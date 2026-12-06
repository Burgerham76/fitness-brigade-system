import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import prisma from '../config/prisma.js';
import { signToken, syncMemberExpiry, verifyToken } from '../middleware/auth.js';
import { isMailerConfigured, sendPasswordResetEmail, sendWelcomeEmail } from '../config/mailer.js';
import {
  firstError,
  normalizePlan,
  validateEmail,
  validateMiddleName,
  validateOptionalUrl,
  validatePassword,
  validatePersonName,
  validatePhone,
} from '../utils/validators.js';

const router = Router();
const googleClient = new OAuth2Client();

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, resetTokenHash, resetTokenExpiresAt, ...safe } = user;
  return {
    ...safe,
    membershipEnd: safe.membershipEnd ? safe.membershipEnd.toISOString().split('T')[0] : null,
  };
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'FB'
  );
}

// POST /api/auth/register — Member self-registration (starts as PENDING)
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      firstName,
      middleName,
      lastName,
      email,
      password,
      phone,
      address,
      emergencyContactName,
      emergencyContactPhone,
      plan,
    } = req.body;

    const usingSplitName = firstName !== undefined || lastName !== undefined;
    const composedName = usingSplitName
      ? [firstName, middleName, lastName].map((p) => String(p ?? '').trim()).filter(Boolean).join(' ')
      : String(name ?? '').trim();

    const validationError = firstError(
      usingSplitName
        ? firstError(
            validatePersonName(firstName, 'First name'),
            validateMiddleName(middleName, 'Middle name'),
            validatePersonName(lastName, 'Last name')
          )
        : validatePersonName(name, 'Full name'),
      validateEmail(email),
      validatePassword(password),
      validatePhone(phone, 'Phone number', { required: false }),
      validatePersonName(emergencyContactName, 'Emergency contact name', { required: false }),
      validatePhone(emergencyContactPhone, 'Emergency contact phone', { required: false })
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing && !existing.isDeleted) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    if (existing && existing.isDeleted) {
      return res.status(409).json({
        error: 'An archived account already uses this email. Ask System Admin to restore it.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: composedName,
        email: normalizedEmail,
        passwordHash,
        role: 'MEMBER',
        status: 'PENDING',
        plan: normalizePlan(plan),
        avatar: getInitials(composedName),
        phone: phone?.trim() || '',
        address: address?.trim() || '',
        emergencyContactName: emergencyContactName?.trim() || '',
        emergencyContactPhone: emergencyContactPhone?.trim() || '',
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Registration Received',
        message: 'Complete your payment online via GCash or Maya to activate your membership pass.',
      },
    });

    sendWelcomeEmail({ to: user.email, name: user.name }).catch(() => {});

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to register member.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!user || user.isDeleted) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.status === 'INACTIVE') {
      return res.status(403).json({ error: 'Account is deactivated. Contact System Admin.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const syncedUser = await syncMemberExpiry(user);
    const token = signToken(syncedUser);
    return res.json({ token, user: sanitizeUser(syncedUser) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

// POST /api/auth/google — Verify Google ID token and sign in / register member
router.post('/google', async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      return res.status(503).json({ error: 'Google Sign-In is not configured on the server yet.' });
    }

    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ error: 'Google credential token is required.' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({ error: 'Google account email is not verified.' });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const googleId = payload.sub;
    const displayName = (payload.name || normalizedEmail.split('@')[0] || 'Gym Member').trim().slice(0, 80);

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email: normalizedEmail }],
      },
    });

    if (user?.isDeleted) {
      return res.status(403).json({ error: 'This account has been archived. Contact System Admin.' });
    }
    if (user?.status === 'INACTIVE') {
      return res.status(403).json({ error: 'Account is deactivated. Contact System Admin.' });
    }

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      const unusablePasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      user = await prisma.user.create({
        data: {
          name: displayName,
          email: normalizedEmail,
          passwordHash: unusablePasswordHash,
          role: 'MEMBER',
          status: 'PENDING',
          plan: 'Monthly',
          avatar: getInitials(displayName),
          googleId,
          authProvider: 'GOOGLE',
        },
      });

      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Registration Received',
          message: 'Complete your payment online via GCash or Maya to activate your membership pass.',
        },
      });

      sendWelcomeEmail({ to: user.email, name: user.name }).catch(() => {});
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId,
          authProvider: user.authProvider === 'LOCAL' ? 'LOCAL_AND_GOOGLE' : user.authProvider,
        },
      });
    }

    user = await syncMemberExpiry(user);
    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user), isNewUser });
  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(401).json({ error: 'Invalid or expired Google Sign-In token.' });
  }
});

// POST /api/auth/forgot-password — Generate 6-digit reset code & send email
router.post('/forgot-password', async (req, res) => {
  try {
    if (!isMailerConfigured()) {
      return res.status(503).json({
        error: 'Password reset email service is not configured on the server. Contact System Admin.',
      });
    }

    const emailErr = validateEmail(req.body.email);
    if (emailErr) {
      return res.status(400).json({ error: emailErr });
    }

    const normalizedEmail = req.body.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (user && !user.isDeleted && user.status !== 'INACTIVE') {
      const resetCode = String(crypto.randomInt(100000, 1000000));
      const resetTokenHash = crypto.createHash('sha256').update(resetCode).digest('hex');
      const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

      await prisma.user.update({
        where: { id: user.id },
        data: { resetTokenHash, resetTokenExpiresAt },
      });

      const mailRes = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetCode,
        expiresMinutes: 15,
      });
      if (!mailRes?.sent) {
        return res.status(502).json({
          error: `Unable to send password reset email right now (${mailRes?.error || 'delivery failed'}).`,
        });
      }
    }

    return res.json({
      message: 'If an active account matches that email, a 6-digit reset code has been sent (check Spam/Junk too).',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Failed to process password reset request.' });
  }
});

// POST /api/auth/reset-password — Verify 6-digit code and set new password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword, confirmPassword } = req.body;
    const validationError = firstError(
      validateEmail(email),
      !/^\d{6}$/.test(String(code || '').trim()) ? 'Enter the 6-digit verification code from your email.' : null,
      validatePassword(newPassword, 'New password'),
      newPassword !== confirmPassword ? 'New password and confirmation do not match.' : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (
      !user ||
      user.isDeleted ||
      user.status === 'INACTIVE' ||
      !user.resetTokenHash ||
      !user.resetTokenExpiresAt ||
      user.resetTokenExpiresAt <= new Date()
    ) {
      return res.status(400).json({ error: 'Reset code is invalid or has expired.' });
    }

    const submittedHash = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
    const a = Buffer.from(submittedHash, 'hex');
    const b = Buffer.from(user.resetTokenHash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ error: 'Reset code is invalid or has expired.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
        authProvider: user.authProvider === 'GOOGLE' ? 'LOCAL_AND_GOOGLE' : user.authProvider,
      },
    });

    return res.json({ message: 'Password reset successful. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// GET /api/auth/me
router.get('/me', verifyToken, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

// PATCH /api/auth/profile
router.patch('/profile', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, address, emergencyContactName, emergencyContactPhone, specialty, contactLink } = req.body;
    const canEditEmail = email !== undefined && req.user.role === 'MEMBER';

    const validationError = firstError(
      name !== undefined ? validatePersonName(name, 'Full name') : null,
      canEditEmail ? validateEmail(email) : null,
      phone !== undefined ? validatePhone(phone, 'Phone number', { required: false }) : null,
      emergencyContactName !== undefined
        ? validatePersonName(emergencyContactName, 'Emergency contact name', { required: false })
        : null,
      emergencyContactPhone !== undefined
        ? validatePhone(emergencyContactPhone, 'Emergency contact phone', { required: false })
        : null,
      contactLink !== undefined && req.user.role === 'TRAINER'
        ? validateOptionalUrl(contactLink, 'Direct contact link')
        : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    let nextEmail;
    if (canEditEmail) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== req.user.email) {
        const dup = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (dup && dup.id !== req.user.id) {
          return res.status(409).json({ error: 'That email address is already registered to another account.' });
        }
        nextEmail = normalizedEmail;
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name !== undefined ? { name: name.trim(), avatar: getInitials(name) } : {}),
        ...(nextEmail ? { email: nextEmail } : {}),
        ...(phone !== undefined ? { phone: phone.trim() } : {}),
        ...(address !== undefined ? { address: address.trim() } : {}),
        ...(emergencyContactName !== undefined ? { emergencyContactName: emergencyContactName.trim() } : {}),
        ...(emergencyContactPhone !== undefined ? { emergencyContactPhone: emergencyContactPhone.trim() } : {}),
        ...(specialty !== undefined && req.user.role === 'TRAINER' ? { specialty: specialty.trim() } : {}),
        ...(contactLink !== undefined && req.user.role === 'TRAINER' ? { contactLink: contactLink.trim() } : {}),
      },
    });

    return res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// PATCH /api/auth/change-password
router.patch('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const isGoogleOnly = req.user.authProvider === 'GOOGLE';

    if ((!isGoogleOnly && !currentPassword) || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All password fields are required.' });
    }
    const pwError = firstError(
      validatePassword(newPassword, 'New password'),
      newPassword !== confirmPassword ? 'New password and confirmation do not match.' : null
    );
    if (pwError) {
      return res.status(400).json({ error: pwError });
    }

    if (!isGoogleOnly) {
      const matchesCurrent = await bcrypt.compare(currentPassword, req.user.passwordHash);
      if (!matchesCurrent) {
        return res.status(400).json({ error: 'Current password is incorrect.' });
      }
      if (currentPassword === newPassword) {
        return res.status(400).json({ error: 'New password must be different from your current password.' });
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        passwordHash,
        authProvider: isGoogleOnly ? 'LOCAL_AND_GOOGLE' : req.user.authProvider,
      },
    });

    return res.json({
      message: isGoogleOnly ? 'Local password set successfully.' : 'Password updated successfully.',
      user: sanitizeUser(updated),
    });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ error: 'Failed to update password.' });
  }
});

export default router;
