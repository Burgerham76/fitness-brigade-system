import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireActiveMember, requireRole, verifyToken } from '../middleware/auth.js';

const router = Router();

const FALLBACK_WORKOUTS = {
  'Muscle Gain': [
    { day: 'Day 1 — Upper Push', focus: 'Chest, Shoulders, Triceps', exercises: ['Barbell Bench Press 4x8', 'Incline Dumbbell Press 3x10', 'Overhead Press 3x8', 'Cable Tricep Pushdown 3x12'] },
    { day: 'Day 2 — Lower Body', focus: 'Quads, Hamstrings, Calves', exercises: ['Back Squat 4x6', 'Romanian Deadlift 3x10', 'Leg Press 3x12', 'Standing Calf Raise 4x15'] },
    { day: 'Day 3 — Upper Pull', focus: 'Back, Rear Delts, Biceps', exercises: ['Lat Pulldown 4x10', 'Seated Cable Row 3x10', 'Face Pulls 3x15', 'Dumbbell Hammer Curl 3x12'] },
  ],
  'Fat Loss': [
    { day: 'Day 1 — Full Body Circuit', focus: 'Compound + Conditioning', exercises: ['Goblet Squat 4x12', 'Push-ups 4x15', 'Kettlebell Swings 4x20', 'Treadmill Incline Walk 20 min'] },
    { day: 'Day 2 — Upper + Core', focus: 'Metabolic Resistance', exercises: ['Dumbbell Row 3x12', 'Overhead Press 3x12', 'Plank Hold 3x45s', 'Rowing Ergometer 15 min'] },
    { day: 'Day 3 — Lower + HIIT', focus: 'Legs + Interval Cardio', exercises: ['Walking Lunges 3x20', 'Leg Curl 3x12', 'StairMaster Intervals 15 min', 'Dead Bug 3x12'] },
  ],
  'General Fitness': [
    { day: 'Day 1 — Foundation Push/Legs', focus: 'Strength & Mobility', exercises: ['Squat 3x10', 'Dumbbell Bench Press 3x10', 'Plank 3x40s', '15 min Brisk Cardio'] },
    { day: 'Day 2 — Foundation Pull/Core', focus: 'Posture & Endurance', exercises: ['Cable Row 3x12', 'Lat Pulldown 3x12', 'Farmer Carry 3x40m', '15 min Cycling'] },
  ],
};

// POST /api/workouts/generate — MVP structured plan (Gemini AI integration ready for Final Defense)
router.post('/generate', verifyToken, requireRole('MEMBER'), requireActiveMember, async (req, res) => {
  try {
    const heightCm = Number(req.body.heightCm) || 170;
    const weightKg = Number(req.body.weightKg) || 70;
    const goal = req.body.goal || 'Muscle Gain';
    const daysPerWeek = Number(req.body.daysPerWeek) || 3;
    const h = heightCm / 100;
    const bmi = Number((weightKg / (h * h)).toFixed(1));

    const planJson = FALLBACK_WORKOUTS[goal] || FALLBACK_WORKOUTS['General Fitness'];

    const saved = await prisma.workoutProgram.create({
      data: {
        userId: req.user.id,
        heightCm,
        weightKg,
        bmi,
        goal,
        daysPerWeek,
        planJson,
      },
    });

    res.status(201).json({ program: saved, source: 'mvp-structured' });
  } catch (err) {
    console.error('Workout generate error:', err);
    res.status(500).json({ error: 'Failed to generate workout program.' });
  }
});

export default router;
