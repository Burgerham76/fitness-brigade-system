import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import { sanitizeUser } from './auth.js';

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
router.get('/members', verifyToken, requireRole('STAFF', 'ADMIN', 'OWNER'), async (_req, res) => {
  try {
    const members = await prisma.user.findMany({
      where: { isDeleted: false, role: 'MEMBER' },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ members: members.map(sanitizeUser) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load members.' });
  }
});

// POST /api/users/members — Staff & Admin create member
router.post('/members', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const { name, email, phone, address, emergencyContactName, emergencyContactPhone, plan } = req.body;
    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists && !exists.isDeleted) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    const tempPassword = Math.random().toString(36).slice(-8);
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const member = await prisma.user.create({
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

    res.status(201).json({ member: sanitizeUser(member) });
  } catch (err) {
    console.error('Create member error:', err);
    res.status(500).json({ error: 'Failed to create member.' });
  }
});

// PATCH /api/users/members/:id — Staff & Admin
router.patch('/members/:id', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const { name, phone, address, emergencyContactName, emergencyContactPhone, plan } = req.body;
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined ? { name: name.trim(), avatar: getInitials(name) } : {}),
        ...(phone !== undefined ? { phone: phone.trim() } : {}),
        ...(address !== undefined ? { address: address.trim() } : {}),
        ...(emergencyContactName !== undefined ? { emergencyContactName: emergencyContactName.trim() } : {}),
        ...(emergencyContactPhone !== undefined ? { emergencyContactPhone: emergencyContactPhone.trim() } : {}),
        ...(plan !== undefined ? { plan: plan === 'Yearly' ? 'Yearly' : 'Monthly' } : {}),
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
    await prisma.user.update({
      where: { id: req.params.id },
      data: { isDeleted: true },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete member.' });
  }
});

// GET /api/users/personnel — Admin
router.get('/personnel', verifyToken, requireRole('ADMIN'), async (_req, res) => {
  try {
    const personnel = await prisma.user.findMany({
      where: { isDeleted: false, role: { not: 'MEMBER' } },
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
    if (!name?.trim() || !email?.trim() || !role) {
      return res.status(400).json({ error: 'Name, email, and role are required.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists && !exists.isDeleted) {
      return res.status(409).json({ error: 'Email already in use.' });
    }

    const passwordHash = await bcrypt.hash(password || 'password', 10);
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
    res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create personnel account.' });
  }
});

// PATCH /api/users/personnel/:id — Admin
router.patch('/personnel/:id', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, role, phone, specialty, contactLink, status } = req.body;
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
    await prisma.user.update({
      where: { id: req.params.id },
      data: { isDeleted: true },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove personnel account.' });
  }
});

export default router;
