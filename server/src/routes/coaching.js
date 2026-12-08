import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireActiveMember, requireRole, syncMemberExpiry, verifyToken } from '../middleware/auth.js';
import { validateNonEmptyText } from '../utils/validators.js';

const router = Router();

// GET /api/coaching/schedules — returns { schedules: { [trainerId]: scheduleJson }, bookedSlots: { [trainerId]: [{ schedule, status }] } }
router.get('/schedules', verifyToken, async (_req, res) => {
  try {
    const [rows, activeEnrollments] = await Promise.all([
      prisma.trainerSchedule.findMany(),
      prisma.coachingEnrollment.findMany({
        where: { isDeleted: false, status: { in: ['PENDING', 'ACCEPTED'] } },
        select: { trainerId: true, schedule: true, status: true },
      }),
    ]);

    const schedules = {};
    const bookedSlots = {};
    for (const r of rows) {
      const json = r.scheduleJson && typeof r.scheduleJson === 'object' ? r.scheduleJson : {};
      schedules[r.trainerId] = json;
      const manualBooked = json.__booked && typeof json.__booked === 'object' ? json.__booked : {};
      for (const [day, hours] of Object.entries(manualBooked)) {
        if (!Array.isArray(hours)) continue;
        if (!bookedSlots[r.trainerId]) bookedSlots[r.trainerId] = [];
        for (const hr of hours) {
          bookedSlots[r.trainerId].push({ schedule: `${day} ${hr}`, status: 'Booked' });
        }
      }
    }

    for (const e of activeEnrollments) {
      if (!bookedSlots[e.trainerId]) bookedSlots[e.trainerId] = [];
      const exists = bookedSlots[e.trainerId].some(
        (b) => b.schedule.toLowerCase() === String(e.schedule || '').trim().toLowerCase()
      );
      if (!exists) {
        bookedSlots[e.trainerId].push({
          schedule: e.schedule,
          status: e.status === 'ACCEPTED' ? 'Booked' : 'Reserved',
        });
      }
    }

    res.json({ schedules, bookedSlots });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load trainer schedules.' });
  }
});

// PUT /api/coaching/schedules/:trainerId
router.put('/schedules/:trainerId', verifyToken, requireRole('TRAINER', 'STAFF', 'ADMIN'), async (req, res) => {
  try {
    const { trainerId } = req.params;
    if (req.user.role === 'TRAINER' && req.user.id !== trainerId) {
      return res.status(403).json({ error: 'Trainers can only update their own schedule.' });
    }
    const { scheduleJson } = req.body;
    const saved = await prisma.trainerSchedule.upsert({
      where: { trainerId },
      update: { scheduleJson: scheduleJson || {} },
      create: { trainerId, scheduleJson: scheduleJson || {} },
    });
    res.json({ schedule: saved });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save trainer schedule.' });
  }
});

// GET /api/coaching/enrollments
router.get('/enrollments', verifyToken, async (req, res) => {
  try {
    let where = { isDeleted: false };
    if (req.user.role === 'MEMBER') where = { memberId: req.user.id, isDeleted: false };
    else if (req.user.role === 'TRAINER') where = { trainerId: req.user.id, isDeleted: false };

    const enrollments = await prisma.coachingEnrollment.findMany({
      where,
      orderBy: { dateSubmitted: 'desc' },
    });
    const formatted = enrollments.map((e) => ({
      ...e,
      dateSubmitted: e.dateSubmitted.toISOString().split('T')[0],
    }));
    res.json({ enrollments: formatted });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load enrollments.' });
  }
});

// POST /api/coaching/enrollments — Member requests coaching
router.post('/enrollments', verifyToken, requireRole('MEMBER'), requireActiveMember, async (req, res) => {
  try {
    const { trainerId, schedule, notes } = req.body;
    const chosenSchedule = String(schedule ?? '').trim();
    if (!chosenSchedule) {
      return res.status(400).json({ error: 'Please select a preferred schedule slot.' });
    }

    const trainer = await prisma.user.findUnique({ where: { id: trainerId } });
    if (!trainer || trainer.isDeleted || trainer.role !== 'TRAINER') {
      return res.status(404).json({ error: 'Trainer not found.' });
    }

    const existing = await prisma.coachingEnrollment.findFirst({
      where: {
        memberId: req.user.id,
        trainerId,
        isDeleted: false,
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
    });
    if (existing) {
      return res.status(409).json({ error: 'You already have an active or pending request with this coach.' });
    }

    const trainerSlotTaken = await prisma.coachingEnrollment.findFirst({
      where: {
        trainerId,
        isDeleted: false,
        status: { in: ['PENDING', 'ACCEPTED'] },
        schedule: { equals: chosenSchedule, mode: 'insensitive' },
      },
    });
    const trainerSchedRow = await prisma.trainerSchedule.findUnique({ where: { trainerId } });
    const manualBooked =
      trainerSchedRow?.scheduleJson &&
      typeof trainerSchedRow.scheduleJson === 'object' &&
      trainerSchedRow.scheduleJson.__booked &&
      typeof trainerSchedRow.scheduleJson.__booked === 'object'
        ? trainerSchedRow.scheduleJson.__booked
        : {};
    const manuallyMarkedBooked = Object.entries(manualBooked).some(
      ([day, hours]) =>
        Array.isArray(hours) &&
        hours.some((hr) => `${day} ${hr}`.toLowerCase() === chosenSchedule.toLowerCase())
    );

    if (trainerSlotTaken || manuallyMarkedBooked) {
      return res.status(409).json({
        error: 'This schedule slot is already reserved or booked. Please choose another available slot.',
      });
    }

    const created = await prisma.coachingEnrollment.create({
      data: {
        memberId: req.user.id,
        trainerId: trainer.id,
        memberName: req.user.name,
        trainerName: trainer.name,
        specialty: trainer.specialty || 'Personal Training',
        schedule: chosenSchedule,
        status: 'PENDING',
        assignedBy: 'MEMBER_REQUEST',
        notes: notes?.trim() || '',
      },
    });
    res.status(201).json({
      enrollment: { ...created, dateSubmitted: created.dateSubmitted.toISOString().split('T')[0] },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit coaching request.' });
  }
});

// PATCH /api/coaching/enrollments/:id/respond — Trainer accepts/declines
router.patch('/enrollments/:id/respond', verifyToken, requireRole('TRAINER'), async (req, res) => {
  try {
    const { decision, rejectionReason } = req.body; // 'ACCEPTED' | 'REJECTED'
    if (decision !== 'ACCEPTED' && decision !== 'REJECTED') {
      return res.status(400).json({ error: 'Invalid decision.' });
    }
    if (decision === 'REJECTED') {
      const reasonErr = validateNonEmptyText(rejectionReason, 'Decline reason', { min: 3, max: 300 });
      if (reasonErr) {
        return res.status(400).json({ error: reasonErr });
      }
    }

    const enrollment = await prisma.coachingEnrollment.findUnique({ where: { id: req.params.id } });
    if (!enrollment || enrollment.isDeleted || enrollment.trainerId !== req.user.id) {
      return res.status(404).json({ error: 'Enrollment request not found.' });
    }
    if (enrollment.status !== 'PENDING') {
      return res.status(409).json({ error: 'Enrollment request has already been processed.' });
    }

    const trimmedReason = decision === 'REJECTED' ? rejectionReason.trim() : null;
    const updated = await prisma.coachingEnrollment.update({
      where: { id: enrollment.id },
      data: {
        status: decision,
        contactLink: decision === 'ACCEPTED' ? req.user.contactLink || 'https://t.me/fitnessbrigade' : null,
        rejectionReason: trimmedReason,
      },
    });

    await prisma.notification.create({
      data: {
        userId: enrollment.memberId,
        title: decision === 'ACCEPTED' ? 'Coaching Request Accepted' : 'Coaching Request Declined',
        message:
          decision === 'ACCEPTED'
            ? `${req.user.name} accepted your ${enrollment.schedule} coaching request.`
            : `${req.user.name} declined your ${enrollment.schedule} coaching request. Reason: ${trimmedReason}`,
      },
    });

    res.json({ enrollment: { ...updated, dateSubmitted: updated.dateSubmitted.toISOString().split('T')[0] } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update enrollment.' });
  }
});

// PATCH /api/coaching/enrollments/:id/session — Trainer edits active client session/notes
router.patch('/enrollments/:id/session', verifyToken, requireRole('TRAINER'), async (req, res) => {
  try {
    const { schedule, notes } = req.body;
    const enrollment = await prisma.coachingEnrollment.findUnique({ where: { id: req.params.id } });
    if (!enrollment || enrollment.isDeleted || enrollment.trainerId !== req.user.id || enrollment.status !== 'ACCEPTED') {
      return res.status(404).json({ error: 'Client enrollment not found.' });
    }
    const updated = await prisma.coachingEnrollment.update({
      where: { id: enrollment.id },
      data: {
        ...(schedule !== undefined ? { schedule } : {}),
        ...(notes !== undefined ? { notes } : {}),
      },
    });
    res.json({ enrollment: { ...updated, dateSubmitted: updated.dateSubmitted.toISOString().split('T')[0] } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update client session.' });
  }
});

// POST /api/coaching/assign — ADMIN ONLY: assign or reassign a trainer directly
router.post('/assign', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const { memberId, trainerId, notes } = req.body;
    const rawMember = await prisma.user.findUnique({ where: { id: memberId } });
    const trainer = await prisma.user.findUnique({ where: { id: trainerId } });

    if (!rawMember || rawMember.isDeleted || rawMember.role !== 'MEMBER') {
      return res.status(404).json({ error: 'Member not found.' });
    }
    const member = await syncMemberExpiry(rawMember);
    if (member.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Member must be ACTIVE before assigning a trainer.' });
    }
    if (!trainer || trainer.isDeleted || trainer.role !== 'TRAINER') {
      return res.status(404).json({ error: 'Trainer not found.' });
    }

    const assignment = await prisma.$transaction(async (tx) => {
      await tx.coachingEnrollment.updateMany({
        where: { memberId, isDeleted: false, status: { in: ['ACCEPTED', 'PENDING'] } },
        data: { isDeleted: true, endedAt: new Date() },
      });

      return tx.coachingEnrollment.create({
        data: {
          memberId: member.id,
          trainerId: trainer.id,
          memberName: member.name,
          trainerName: trainer.name,
          specialty: trainer.specialty || 'Personal Training',
          schedule: 'Assigned by Admin',
          status: 'ACCEPTED',
          assignedBy: 'ADMIN',
          notes: notes?.trim() || 'Assigned by System Admin',
          contactLink: trainer.contactLink || 'https://t.me/fitnessbrigade',
        },
      });
    });

    res.status(201).json({
      enrollment: { ...assignment, dateSubmitted: assignment.dateSubmitted.toISOString().split('T')[0] },
    });
  } catch (err) {
    console.error('Admin assign error:', err);
    res.status(500).json({ error: 'Failed to assign trainer.' });
  }
});

// DELETE /api/coaching/assign/:memberId — ADMIN ONLY: archive active trainer assignment
router.delete('/assign/:memberId', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.coachingEnrollment.updateMany({
      where: { memberId: req.params.memberId, isDeleted: false, status: 'ACCEPTED' },
      data: { isDeleted: true, endedAt: new Date() },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unassign trainer.' });
  }
});

export default router;
