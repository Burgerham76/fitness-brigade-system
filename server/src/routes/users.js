import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import { sanitizeUser } from './auth.js';
import { sendAccountCredentialsEmail } from '../config/mailer.js';
import {
  firstError,
  normalizePlan,
  validateEmail,
  validateOptionalUrl,
  validatePassword,
  validatePersonName,
  validatePhone,
} from '../utils/validators.js';

const ALLOWED_PERSONNEL_ROLES = ['STAFF', 'TRAINER', 'ADMIN', 'OWNER'];

const router = Router();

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

// GET /api/users/trainers — Public to any signed-in user
router.get('/trainers', verifyToken, async (_req, res) => {
  try {
    const trainers = await prisma.user.findMany({
      where: { isDeleted: false, role: 'TRAINER' },
      orderBy: { name: 'asc' },
    });
    res.json({ trainers: trainers.map(sanitizeUser) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load trainers.' });
  }
});

// GET /api/users/members — Staff & Admin
router.get('/members', verifyToken, requireRole('STAFF', 'ADMIN', 'OWNER'), async (req, res) => {
  try {
    const includeArchived = req.query.includeArchived === 'true' && req.user.role === 'ADMIN';
    const members = await prisma.user.findMany({
      where: includeArchived ? { role: 'MEMBER' } : { isDeleted: false, role: 'MEMBER' },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ members: members.map(sanitizeUser) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load members.' });
  }
});

// POST /api/users/members — Staff & Admin create member (optional in-person immediate activation)
router.post('/members', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      emergencyContactName,
      emergencyContactPhone,
      plan,
      activateImmediately,
      paymentMethod,
    } = req.body;
    const validationError = firstError(
      validatePersonName(name, 'Full name'),
      validateEmail(email),
      validatePhone(phone, 'Phone number', { required: false }),
      validatePersonName(emergencyContactName, 'Emergency contact name', { required: false }),
      validatePhone(emergencyContactPhone, 'Emergency contact phone', { required: false })
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists && !exists.isDeleted) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }
    if (exists && exists.isDeleted) {
      return res.status(409).json({
        error: 'An archived account already uses this email. Restore it from Archived Members instead.',
      });
    }

    const tempPassword = crypto.randomBytes(5).toString('hex');
    const passwordHash = await bcrypt.hash(tempPassword, 10);
    const chosenPlan = normalizePlan(plan);
    const shouldActivate = Boolean(activateImmediately);
    const allowedMethods = ['Cash', 'GCash', 'Maya'];
    const chosenMethod = allowedMethods.includes(paymentMethod) ? paymentMethod : 'Cash';

    const settings = shouldActivate
      ? await prisma.systemSetting.findUnique({ where: { id: 1 } })
      : null;

    const member = await prisma.$transaction(async (tx) => {
      let membershipEnd = null;
      if (shouldActivate) {
        const daysToAdd = chosenPlan === 'Yearly' ? 365 : chosenPlan === 'Quarterly' ? 90 : 30;
        membershipEnd = new Date();
        membershipEnd.setDate(membershipEnd.getDate() + daysToAdd);
      }

      const created = await tx.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
          role: 'MEMBER',
          status: shouldActivate ? 'ACTIVE' : 'PENDING',
          plan: chosenPlan,
          membershipEnd,
          avatar: getInitials(name),
          phone: phone?.trim() || '',
          address: address?.trim() || '',
          emergencyContactName: emergencyContactName?.trim() || '',
          emergencyContactPhone: emergencyContactPhone?.trim() || '',
        },
      });

      if (shouldActivate) {
        const amount =
          chosenPlan === 'Yearly'
            ? (settings?.yearlyFee ?? 15000)
            : chosenPlan === 'Quarterly'
              ? (settings?.quarterlyFee ?? 4000)
              : (settings?.monthlyFee ?? 1500);

        await tx.payment.create({
          data: {
            userId: created.id,
            memberName: created.name,
            plan: chosenPlan,
            amount,
            method: chosenMethod,
            referenceNumber: `IN-PERSON-${Date.now().toString().slice(-6)}`,
            status: 'VERIFIED',
            verifiedBy: `${req.user.name} (${req.user.role})`,
            verifiedAt: new Date(),
          },
        });

        await tx.notification.create({
          data: {
            userId: created.id,
            title: 'Membership Activated (In-Person)',
            message: `Your ${chosenPlan} membership (${chosenMethod}) is now ACTIVE until ${membershipEnd.toISOString().split('T')[0]}.`,
          },
        });
      }

      return created;
    });

    sendAccountCredentialsEmail({
      to: member.email,
      name: member.name,
      role: 'MEMBER',
      tempPassword,
    }).catch(() => {});

    res.status(201).json({ member: sanitizeUser(member) });
  } catch (err) {
    console.error('Create member error:', err);
    res.status(500).json({ error: 'Failed to create member.' });
  }
});

// PATCH /api/users/members/:id — System Admin only (member name is locked)
router.patch('/members/:id', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const {
      email,
      phone,
      address,
      emergencyContactName,
      emergencyContactPhone,
      plan,
      newPassword,
    } = req.body;
    const hasNewPassword = newPassword !== undefined && String(newPassword).length > 0;
    const validationError = firstError(
      email !== undefined ? validateEmail(email) : null,
      phone !== undefined ? validatePhone(phone, 'Phone number', { required: false }) : null,
      emergencyContactName !== undefined
        ? validatePersonName(emergencyContactName, 'Emergency contact name', { required: false })
        : null,
      emergencyContactPhone !== undefined
        ? validatePhone(emergencyContactPhone, 'Emergency contact phone', { required: false })
        : null,
      hasNewPassword ? validatePassword(String(newPassword), 'New password') : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.isDeleted || target.role !== 'MEMBER') {
      return res.status(404).json({ error: 'Active member not found.' });
    }

    let nextEmail;
    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== target.email) {
        const dup = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (dup && dup.id !== target.id) {
          return res.status(409).json({ error: 'Email is already registered to another account.' });
        }
        nextEmail = normalizedEmail;
      }
    }

    const passwordUpdates = hasNewPassword
      ? {
          passwordHash: await bcrypt.hash(String(newPassword), 10),
          resetTokenHash: null,
          resetTokenExpiresAt: null,
          authProvider: target.authProvider === 'GOOGLE' ? 'LOCAL_AND_GOOGLE' : target.authProvider,
        }
      : {};

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(nextEmail ? { email: nextEmail } : {}),
        ...(phone !== undefined ? { phone: phone.trim() } : {}),
        ...(address !== undefined ? { address: address.trim() } : {}),
        ...(emergencyContactName !== undefined ? { emergencyContactName: emergencyContactName.trim() } : {}),
        ...(emergencyContactPhone !== undefined ? { emergencyContactPhone: emergencyContactPhone.trim() } : {}),
        ...(plan !== undefined ? { plan: normalizePlan(plan) } : {}),
        ...passwordUpdates,
      },
    });
    res.json({ member: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update member.' });
  }
});

// DELETE /api/users/members/:id — Soft delete
router.delete('/members/:id', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.isDeleted || target.role !== 'MEMBER') {
      return res.status(404).json({ error: 'Active member not found.' });
    }
    await prisma.user.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date() },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to archive member.' });
  }
});

// PATCH /api/users/members/:id/restore — Admin restore archived member
router.patch('/members/:id/restore', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.role !== 'MEMBER') {
      return res.status(404).json({ error: 'Member not found.' });
    }
    const restored = await prisma.user.update({
      where: { id: req.params.id },
      data: { isDeleted: false, deletedAt: null },
    });
    res.json({ member: sanitizeUser(restored) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to restore member.' });
  }
});

// GET /api/users/personnel — Admin
router.get('/personnel', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const includeArchived = req.query.includeArchived === 'true';
    const personnel = await prisma.user.findMany({
      where: includeArchived ? { role: { not: 'MEMBER' } } : { isDeleted: false, role: { not: 'MEMBER' } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ personnel: personnel.map(sanitizeUser) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load personnel.' });
  }
});

// POST /api/users/personnel — Admin
router.post('/personnel', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, email, role, phone, specialty, contactLink, password } = req.body;
    const validationError = firstError(
      validatePersonName(name, 'Full name'),
      validateEmail(email),
      !ALLOWED_PERSONNEL_ROLES.includes(role) ? 'Invalid personnel role.' : null,
      validatePhone(phone, 'Phone number', { required: false }),
      validateOptionalUrl(contactLink, 'Contact link'),
      password !== undefined && password !== '' ? validatePassword(password) : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists && !exists.isDeleted) {
      return res.status(409).json({ error: 'Email already in use.' });
    }
    if (exists && exists.isDeleted) {
      return res.status(409).json({
        error: 'An archived personnel account uses this email. Restore it from Archived Personnel instead.',
      });
    }

    const tempPassword = password?.trim() || crypto.randomBytes(5).toString('hex');
    const passwordHash = await bcrypt.hash(tempPassword, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role,
        status: 'ACTIVE',
        avatar: getInitials(name),
        phone: phone?.trim() || '',
        specialty: specialty?.trim() || '',
        contactLink: contactLink?.trim() || '',
      },
    });

    sendAccountCredentialsEmail({
      to: user.email,
      name: user.name,
      role: user.role,
      tempPassword,
    }).catch(() => {});

    res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create personnel account.' });
  }
});

// PATCH /api/users/personnel/:id — Admin
router.patch('/personnel/:id', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, role, phone, specialty, contactLink, status } = req.body;
    const validationError = firstError(
      name !== undefined ? validatePersonName(name, 'Full name') : null,
      role !== undefined && !ALLOWED_PERSONNEL_ROLES.includes(role) ? 'Invalid personnel role.' : null,
      phone !== undefined ? validatePhone(phone, 'Phone number', { required: false }) : null,
      contactLink !== undefined ? validateOptionalUrl(contactLink, 'Contact link') : null,
      status !== undefined && !['ACTIVE', 'INACTIVE'].includes(status) ? 'Invalid account status.' : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (req.params.id === req.user.id && status === 'INACTIVE') {
      return res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
    }
    if (req.params.id === req.user.id && role && role !== 'ADMIN') {
      return res.status(400).json({ error: 'You cannot change your own admin role.' });
    }
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.isDeleted || target.role === 'MEMBER') {
      return res.status(404).json({ error: 'Personnel account not found.' });
    }
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined ? { name: name.trim(), avatar: getInitials(name) } : {}),
        ...(role !== undefined ? { role } : {}),
        ...(phone !== undefined ? { phone: phone.trim() } : {}),
        ...(specialty !== undefined ? { specialty: specialty.trim() } : {}),
        ...(contactLink !== undefined ? { contactLink: contactLink.trim() } : {}),
        ...(status !== undefined ? { status } : {}),
      },
    });
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update personnel account.' });
  }
});

// DELETE /api/users/personnel/:id — Admin soft delete
router.delete('/personnel/:id', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'You cannot archive your own admin account.' });
    }
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.isDeleted || target.role === 'MEMBER') {
      return res.status(404).json({ error: 'Personnel account not found.' });
    }
    await prisma.user.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date() },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to archive personnel account.' });
  }
});

// PATCH /api/users/personnel/:id/restore — Admin restore archived personnel
router.patch('/personnel/:id/restore', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.role === 'MEMBER') {
      return res.status(404).json({ error: 'Personnel account not found.' });
    }
    const restored = await prisma.user.update({
      where: { id: req.params.id },
      data: { isDeleted: false, deletedAt: null },
    });
    res.json({ user: sanitizeUser(restored) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to restore personnel account.' });
  }
});

export default router;
