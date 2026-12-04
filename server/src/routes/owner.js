import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = Router();

// GET /api/owner/analytics
router.get('/analytics', verifyToken, requireRole('OWNER', 'ADMIN'), async (_req, res) => {
  try {
    const [verifiedPayments, walkins, activeMembersCount, totalAttendance, trainers, acceptedEnrollments] =
      await Promise.all([
        prisma.payment.findMany({ where: { status: 'VERIFIED' }, orderBy: { verifiedAt: 'desc' } }),
        prisma.attendance.findMany({ where: { type: 'WALK_IN' } }),
        prisma.user.count({ where: { isDeleted: false, role: 'MEMBER', status: 'ACTIVE' } }),
        prisma.attendance.groupBy({ by: ['type'], _count: { _all: true } }),
        prisma.user.findMany({ where: { isDeleted: false, role: 'TRAINER' }, select: { id: true, name: true } }),
        prisma.coachingEnrollment.findMany({ where: { status: 'ACCEPTED', isDeleted: false }, select: { trainerId: true } }),
      ]);

    const subscriptionRevenue = verifiedPayments.reduce((s, p) => s + p.amount, 0);
    const walkinRevenue = walkins.reduce((s, w) => s + (w.amount || 200), 0);

    const attendanceByType = {
      SELF_CHECKIN: totalAttendance.find((t) => t.type === 'SELF_CHECKIN')?._count._all || 0,
      WALK_IN: totalAttendance.find((t) => t.type === 'WALK_IN')?._count._all || 0,
      STAFF_MANUAL: totalAttendance.find((t) => t.type === 'STAFF_MANUAL')?._count._all || 0,
    };

    const trainerClientLoad = trainers.map((t) => ({
      name: t.name.replace('Coach ', ''),
      clients: acceptedEnrollments.filter((e) => e.trainerId === t.id).length,
    }));

    res.json({
      subscriptionRevenue,
      walkinRevenue,
      totalRevenue: subscriptionRevenue + walkinRevenue,
      activeMembersCount,
      attendanceByType,
      trainerClientLoad,
      verifiedPayments: verifiedPayments.map((p) => ({
        ...p,
        dateSubmitted: p.dateSubmitted.toISOString().split('T')[0],
        verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString().split('T')[0] : null,
      })),
    });
  } catch (err) {
    console.error('Owner analytics error:', err);
    res.status(500).json({ error: 'Failed to load analytics.' });
  }
});

export default router;
