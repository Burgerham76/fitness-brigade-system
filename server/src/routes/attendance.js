import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireActiveMember, requireRole, syncMemberExpiry, verifyToken } from '../middleware/auth.js';
import { validatePersonName } from '../utils/validators.js';

const router = Router();

// GET /api/attendance
router.get('/', verifyToken, requireRole('MEMBER', 'STAFF', 'ADMIN', 'OWNER'), async (req, res) => {
  try {
    const where = req.user.role === 'MEMBER' ? { userId: req.user.id } : {};
    const attendance = await prisma.attendance.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 200,
    });
    res.json({ attendance });
  } catch (err) {
    console.error('Get attendance error:', err);
    res.status(500).json({ error: 'Failed to load attendance.' });
  }
});

// POST /api/attendance/self-checkin
router.post('/self-checkin', verifyToken, requireRole('MEMBER'), requireActiveMember, async (req, res) => {
  try {
    const record = await prisma.attendance.create({
      data: {
        userId: req.user.id,
        name: req.user.name,
        type: 'SELF_CHECKIN',
        plan: req.user.plan || 'Monthly',
        status: 'Self Check-in',
      },
    });
    res.status(201).json({ record });
  } catch (err) {
    console.error('Self check-in error:', err);
    res.status(500).json({ error: 'Failed to log check-in.' });
  }
});

// POST /api/attendance/walkin
router.post('/walkin', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const { guestName } = req.body;
    const nameError = validatePersonName(guestName, 'Guest name');
    if (nameError) {
      return res.status(400).json({ error: nameError });
    }
    const settings = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    const fee = settings?.dayPassFee ?? 200;

    const record = await prisma.attendance.create({
      data: {
        userId: null,
        name: guestName.trim(),
        type: 'WALK_IN',
        plan: 'Day Pass',
        amount: fee,
        status: 'Walk-in Pass',
      },
    });
    res.status(201).json({ record });
  } catch (err) {
    console.error('Walk-in error:', err);
    res.status(500).json({ error: 'Failed to log walk-in pass.' });
  }
});

// POST /api/attendance/manual
router.post('/manual', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const { memberId } = req.body;
    const member = await prisma.user.findUnique({ where: { id: memberId } });
    if (!member || member.isDeleted || member.role !== 'MEMBER') {
      return res.status(404).json({ error: 'Member not found.' });
    }
    const syncedMember = await syncMemberExpiry(member);
    if (syncedMember.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Member must be ACTIVE for manual check-in.' });
    }

    const record = await prisma.attendance.create({
      data: {
        userId: syncedMember.id,
        name: syncedMember.name,
        type: 'STAFF_MANUAL',
        plan: syncedMember.plan || 'Monthly',
        status: 'Staff Assisted',
      },
    });
    res.status(201).json({ record });
  } catch (err) {
    console.error('Manual check-in error:', err);
    res.status(500).json({ error: 'Failed to log manual check-in.' });
  }
});

export default router;
