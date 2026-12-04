import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireActiveMember, requireRole, verifyToken } from '../middleware/auth.js';
import { firstError, validateNumberRange } from '../utils/validators.js';
import { generateGroundedWorkout } from '../services/workoutRag.js';

const router = Router();

// GET /api/workouts — Member's saved workout programs (latest first)
router.get('/', verifyToken, requireRole('MEMBER'), async (req, res) => {
  try {
    const programs = await prisma.workoutProgram.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    res.json({ programs });
  } catch (err) {
    console.error('Workouts list error:', err);
    res.status(500).json({ error: 'Failed to load workout programs.' });
  }
});

// POST /api/workouts/generate — Gemini 4 + Exercise Science Literature & Operational Equipment RAG
router.post('/generate', verifyToken, requireRole('MEMBER'), requireActiveMember, async (req, res) => {
  try {
    const validationError = firstError(
      validateNumberRange(req.body.heightCm, 'Height (cm)', { min: 100, max: 250 }),
      validateNumberRange(req.body.weightKg, 'Weight (kg)', { min: 25, max: 300 }),
      validateNumberRange(req.body.daysPerWeek, 'Days per week', { min: 2, max: 5, integer: true })
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const heightCm = Number(req.body.heightCm);
    const weightKg = Number(req.body.weightKg);
    const goal = req.body.goal || 'Muscle Gain';
    const daysPerWeek = Number(req.body.daysPerWeek);
    const h = heightCm / 100;
    const bmi = Number((weightKg / (h * h)).toFixed(1));

    const equipmentRows = await prisma.equipment.findMany({
      where: { isDeleted: false },
      orderBy: { code: 'asc' },
    });

    const generated = await generateGroundedWorkout({
      heightCm,
      weightKg,
      bmi,
      goal,
      daysPerWeek,
      equipmentRows,
    });

    const saved = await prisma.workoutProgram.create({
      data: {
        userId: req.user.id,
        heightCm,
        weightKg,
        bmi,
        goal,
        daysPerWeek,
        planJson: generated,
      },
    });

    res.status(201).json({
      program: saved,
      source: generated.source,
      modelUsed: generated.modelUsed,
    });
  } catch (err) {
    console.error('Workout generate error:', err);
    res.status(500).json({ error: 'Failed to generate workout program.' });
  }
});

// DELETE /api/workouts/:id — Hard delete saved workout history item
router.delete('/:id', verifyToken, requireRole('MEMBER'), async (req, res) => {
  try {
    const existing = await prisma.workoutProgram.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ error: 'Workout program not found.' });
    }
    await prisma.workoutProgram.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete workout error:', err);
    res.status(500).json({ error: 'Failed to delete workout program.' });
  }
});

export default router;
