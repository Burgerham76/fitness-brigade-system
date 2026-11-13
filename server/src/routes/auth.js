import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { signToken, verifyToken } from '../middleware/auth.js';

const router = Router();

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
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
      email,
      password,
      phone,
      address,
      emergencyContactName,
      emergencyContactPhone,
      plan,
    } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing && !existing.isDeleted) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'MEMBER',
        status: 'PENDING',
        plan: plan === 'Yearly' ? 'Yearly' : 'Monthly',
        avatar: getInitials(name),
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

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

// GET /api/auth/me
router.get('/me', verifyToken, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

// PATCH /api/auth/profile
router.patch('/profile', verifyToken, async (req, res) => {
  try {
    const { name, phone, address, emergencyContactName, emergencyContactPhone, specialty, contactLink } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name !== undefined ? { name: name.trim(), avatar: getInitials(name) } : {}),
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
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All password fields are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New password and confirmation do not match.' });
    }

    const matchesCurrent = await bcrypt.compare(currentPassword, req.user.passwordHash);
    if (!matchesCurrent) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'New password must be different from your current password.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash },
    });

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ error: 'Failed to update password.' });
  }
});

export default router;
