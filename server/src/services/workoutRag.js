import { GoogleGenAI } from '@google/genai';
import { EXERCISE_LIBRARY, LITERATURE_CORPUS } from '../data/exerciseLiterature.js';

export function getBmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

function matchesEquipment(exercise, operationalRows) {
  if (!exercise.requiredKeywords || exercise.requiredKeywords.length === 0) return true;
  return operationalRows.some((eq) => {
    const haystack = `${eq.name} ${eq.category}`.toLowerCase();
    return exercise.requiredKeywords.some((kw) => haystack.includes(kw.toLowerCase()));
  });
}

export function retrieveWorkoutContext({ equipmentRows, goal, bmi, daysPerWeek }) {
  const activeRows = (equipmentRows || []).filter((e) => !e.isDeleted);
  const operational = activeRows.filter((e) => e.status === 'Operational' && Number(e.quantity) > 0);
  const unavailable = activeRows.filter((e) => e.status !== 'Operational' || Number(e.quantity) <= 0);
  const bmiCategory = getBmiCategory(bmi);
  const preferLowImpact = bmi >= 25;

  const eligibleExercises = EXERCISE_LIBRARY.filter((ex) => {
    if (!matchesEquipment(ex, operational)) return false;
    if (preferLowImpact && !ex.highBmiSafe && goal !== 'Muscle Gain') return false;
    return true;
  });

  const citations = LITERATURE_CORPUS.filter((doc) => {
    if (doc.tags.includes(goal)) return true;
    if (preferLowImpact && doc.tags.includes('low-impact')) return true;
    if (daysPerWeek >= 3 && doc.id === 'SCHOENFELD-2017') return true;
    return doc.id === 'NSCA-2016';
  });

  return {
    bmiCategory,
    preferLowImpact,
    operational,
    unavailable,
    eligibleExercises,
    citations,
  };
}

function pickExercises(pool, patterns, count = 4, used = new Set()) {
  const selected = [];
  for (const pat of patterns) {
    const candidates = pool.filter((ex) => ex.pattern === pat && !used.has(ex.name));
    for (const ex of candidates) {
      if (selected.length >= count) break;
      selected.push(ex);
      used.add(ex.name);
    }
  }
  if (selected.length < count) {
    for (const ex of pool) {
      if (selected.length >= count) break;
      if (patterns.includes(ex.pattern) && !used.has(ex.name)) {
        selected.push(ex);
        used.add(ex.name);
      }
    }
  }
  if (selected.length < count) {
    for (const ex of pool) {
      if (selected.length >= count) break;
      if (patterns.includes(ex.pattern) && !selected.some((s) => s.name === ex.name)) {
        selected.push(ex);
      }
    }
  }
  return selected.map((ex) => ({
    name: ex.name,
    setsReps: ex.setsReps,
    equipmentUsed: ex.equipmentLabel,
    cue: ex.cue,
  }));
}

function buildDeterministicRagPlan({ goal, bmi, daysPerWeek, context }) {
  const { bmiCategory, operational, unavailable, eligibleExercises, citations } = context;
  const targetCount = daysPerWeek <= 3 ? 6 : 5;
  const templates =
    daysPerWeek === 2
      ? [
          { day: 'Day 1 — Full Body Strength A', focus: 'Horizontal/Vertical Push, Pull, Squat & Core', patterns: ['push', 'pull', 'legs', 'core'] },
          { day: 'Day 2 — Full Body Strength B & Conditioning', focus: 'Hinge, Pull, Push & Cardio', patterns: ['legs', 'pull', 'push', 'cardio', 'conditioning'] },
        ]
      : daysPerWeek === 3
        ? [
            { day: 'Day 1 — Upper Push & Core', focus: 'Chest, Shoulders, Triceps, Core', patterns: ['push', 'core'] },
            { day: 'Day 2 — Lower Body & Cardio', focus: 'Quads, Posterior Chain, Conditioning', patterns: ['legs', 'cardio'] },
            { day: 'Day 3 — Upper Pull & Conditioning', focus: 'Back, Rear Delts, Biceps, Conditioning', patterns: ['pull', 'conditioning', 'core'] },
          ]
        : daysPerWeek === 4
          ? [
              { day: 'Day 1 — Upper Push', focus: 'Chest, Shoulders, Triceps', patterns: ['push', 'core'] },
              { day: 'Day 2 — Lower Body Strength', focus: 'Quads, Hamstrings, Calves', patterns: ['legs'] },
              { day: 'Day 3 — Upper Pull', focus: 'Back, Rear Delts, Biceps', patterns: ['pull', 'core'] },
              { day: 'Day 4 — Conditioning & Core', focus: 'Metabolic Work & Aerobic Fitness', patterns: ['conditioning', 'cardio', 'core'] },
            ]
          : [
              { day: 'Day 1 — Upper Push', focus: 'Chest, Shoulders, Triceps', patterns: ['push', 'core'] },
              { day: 'Day 2 — Lower Body Strength', focus: 'Quads, Hamstrings, Calves', patterns: ['legs'] },
              { day: 'Day 3 — Upper Pull', focus: 'Back, Rear Delts, Biceps', patterns: ['pull'] },
              { day: 'Day 4 — Conditioning & Cardio', focus: 'Low-Impact Aerobic & Functional', patterns: ['conditioning', 'cardio'] },
              { day: 'Day 5 — Full-Body Pump & Core', focus: 'Balanced Hypertrophy & Stability', patterns: ['push', 'pull', 'core'] },
            ];

  const usedAcrossDays = new Set();
  const days = templates.map((t) => ({
    day: t.day,
    focus: t.focus,
    exercises: pickExercises(eligibleExercises, t.patterns, targetCount, usedAcrossDays),
  }));

  const usedLabels = Array.from(
    new Set(days.flatMap((d) => d.exercises.map((e) => e.equipmentUsed)).filter(Boolean))
  );

  return {
    source: 'rag-fallback',
    modelUsed: 'equipment-rag-engine',
    bmiCategory,
    rationale: `Grounded in ${citations.map((c) => c.id).join(', ')} for a ${goal} target (${daysPerWeek} days/week, BMI ${bmi} — ${bmiCategory}). Prescribed strictly from ${operational.length} operational gym assets${unavailable.length ? ` while excluding ${unavailable.map((u) => u.name).join(', ')}` : ''}.`,
    operationalEquipmentUsed: usedLabels,
    excludedEquipment: unavailable.map((u) => `${u.name} (${u.status})`),
    citations: citations.map((c) => ({ id: c.id, title: c.title, source: c.source })),
    days,
  };
}

const GENERIC_EQUIPMENT_WORDS = new Set([
  'press', 'squat', 'bench', 'cable', 'pulley', 'machine', 'commercial', 'olympic',
  'power', 'strength', 'cardio', 'functional', 'weights', 'weight', 'heavy',
  'standard', 'incline', 'decline', 'seated', 'standing', 'chest', 'shoulder',
  'shoulders', 'upper', 'lower', 'trainer', 'system', 'station', 'multi', 'combo',
  'elite', 'series', 'fitness', 'muscle', 'total', 'plate', 'loaded', 'stack',
  'single', 'double', 'vertical', 'horizontal', 'adjustable', 'flat', 'wide',
]);

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isExerciseBlocked(ex, unavailable, operational) {
  const equipNorm = normalizeText(ex.equipmentUsed);
  const fullText = normalizeText(`${ex.name || ''} ${ex.equipmentUsed || ''}`);

  const operationalNames = operational.map((o) => normalizeText(o.name)).filter(Boolean);
  const operationalTokens = new Set(operationalNames.flatMap((n) => n.split(' ')));
  const matchesOperationalDirectly =
    equipNorm === 'bodyweight' ||
    operationalNames.some((opName) => equipNorm === opName || equipNorm.includes(opName) || (equipNorm.length >= 6 && opName.includes(equipNorm)));

  for (const u of unavailable) {
    const uNorm = normalizeText(u.name);
    if (!uNorm) continue;

    // 1. Exact or full-name match on the unavailable machine
    if (fullText.includes(uNorm) || (equipNorm.length >= 6 && uNorm.includes(equipNorm) && !matchesOperationalDirectly)) {
      return true;
    }

    // 2. Distinctive non-generic tokens that do not belong to any operational machine (e.g. "stairmaster", "climber", "ergometer")
    const distinctiveTokens = uNorm
      .split(' ')
      .filter((w) => w.length >= 5 && !GENERIC_EQUIPMENT_WORDS.has(w) && !operationalTokens.has(w));
    if (distinctiveTokens.some((tok) => fullText.includes(tok))) {
      return true;
    }

    // 3. Distinctive 2-word equipment phrases checked against equipmentUsed only (e.g. "power rack", "squat cage", "flat bench")
    if (!matchesOperationalDirectly && equipNorm) {
      const words = uNorm.split(' ').filter((w) => w.length >= 3);
      for (let i = 0; i < words.length - 1; i += 1) {
        const bigram = `${words[i]} ${words[i + 1]}`;
        if (!operationalNames.some((op) => op.includes(bigram)) && equipNorm.includes(bigram)) {
          return true;
        }
      }
    }
  }

  return false;
}

function sanitizeDayPlan(days, { unavailable, operational, eligibleExercises }, minExercisesPerDay = 4) {
  const sanitized = days.map((d) => ({
    day: String(d.day || 'Training Day'),
    focus: String(d.focus || 'Balanced Training'),
    exercises: (Array.isArray(d.exercises) ? d.exercises : [])
      .filter((ex) => !isExerciseBlocked(ex, unavailable, operational))
      .map((ex) => ({
        name: String(ex.name || 'Exercise'),
        setsReps: String(ex.setsReps || '3x10-12'),
        equipmentUsed: String(ex.equipmentUsed || 'Bodyweight'),
        cue: String(ex.cue || 'Control tempo with clean posture.'),
      })),
  }));

  // Backfill any day that fell below minExercisesPerDay using operational eligibleExercises
  const usedAcrossPlan = new Set(
    sanitized.flatMap((d) => d.exercises.map((e) => normalizeText(e.name)))
  );

  for (const day of sanitized) {
    if (day.exercises.length >= minExercisesPerDay) continue;
    const usedOnDay = new Set(day.exercises.map((e) => normalizeText(e.name)));

    for (const candidate of eligibleExercises) {
      if (day.exercises.length >= minExercisesPerDay) break;
      const candKey = normalizeText(candidate.name);
      if (usedOnDay.has(candKey) || usedAcrossPlan.has(candKey)) continue;
      day.exercises.push({
        name: candidate.name,
        setsReps: candidate.setsReps,
        equipmentUsed: candidate.equipmentLabel,
        cue: candidate.cue,
      });
      usedOnDay.add(candKey);
      usedAcrossPlan.add(candKey);
    }

    // If still short, allow exercises used on another day as long as they aren't duplicated on this day
    for (const candidate of eligibleExercises) {
      if (day.exercises.length >= minExercisesPerDay) break;
      const candKey = normalizeText(candidate.name);
      if (usedOnDay.has(candKey)) continue;
      day.exercises.push({
        name: candidate.name,
        setsReps: candidate.setsReps,
        equipmentUsed: candidate.equipmentLabel,
        cue: candidate.cue,
      });
      usedOnDay.add(candKey);
    }
  }

  return sanitized;
}

export async function generateGroundedWorkout({ heightCm, weightKg, bmi, goal, daysPerWeek, equipmentRows }) {
  const context = retrieveWorkoutContext({ equipmentRows, goal, bmi, daysPerWeek });
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return buildDeterministicRagPlan({ goal, bmi, daysPerWeek, context });
  }

  const targetExercisesPerDay = daysPerWeek <= 3 ? 6 : 5;
  const minExercisesPerDay = daysPerWeek <= 3 ? 5 : 4;

  const ai = new GoogleGenAI({ apiKey });
  const operationalList = context.operational
    .map((e) => `- ${e.name} (${e.category}, qty ${e.quantity})`)
    .join('\n');
  const excludedList = context.unavailable.length
    ? context.unavailable.map((e) => `- ${e.name} [${e.status}]`).join('\n')
    : 'None';
  const literatureBlock = context.citations
    .map((c) => `[${c.id}] ${c.title} (${c.source}): ${c.guidance}`)
    .join('\n');
  const exerciseMenu = context.eligibleExercises
    .map((ex) => `- ${ex.name} | Pattern: ${ex.pattern} | Equipment: ${ex.equipmentLabel} | Suggested: ${ex.setsReps} | Ref: ${ex.citationId}`)
    .join('\n');

  const systemInstruction =
    'You are an evidence-based strength & conditioning programmer for Fitness Brigade Gym. ' +
    'Follow ONLY the retrieved literature guidance and ONLY select movements doable with the Operational Equipment or Bodyweight. ' +
    'NEVER prescribe any exercise requiring an Out of Order or Maintenance Required machine listed under Forbidden Equipment.';

  const prompt = `Create a ${daysPerWeek}-day weekly training split for:
- Height: ${heightCm} cm, Weight: ${weightKg} kg, BMI: ${bmi} (${context.bmiCategory})
- Primary Goal: ${goal}

OPERATIONAL GYM EQUIPMENT (AVAILABLE):
${operationalList || '- Bodyweight only'}

FORBIDDEN EQUIPMENT (OUT OF ORDER / MAINTENANCE — DO NOT USE):
${excludedList}

RETRIEVED EXERCISE SCIENCE LITERATURE:
${literatureBlock}

ELIGIBLE MOVEMENTS MENU (GROUNDED TO OPERATIONAL EQUIPMENT):
${exerciseMenu}

Requirements:
- Return exactly ${daysPerWeek} days in "days", with ${targetExercisesPerDay} exercises per day (covering balanced compound and accessory movement patterns for each day's focus, with no duplicate exercises on the same day).
- You may pick movements from the Eligible Movements Menu OR prescribe additional evidence-based exercises that directly use any of the Operational Gym Equipment listed above (including specialized operational machines not in the menu) or Bodyweight.
- For each exercise include "name", "setsReps", "equipmentUsed" (exact operational machine name or Bodyweight), and a short form "cue".
- In "rationale", write 2 concise sentences citing the literature IDs (e.g. ACSM-2021-RT) and noting excluded machines if any.`;

  const responseSchema = {
    type: 'object',
    properties: {
      rationale: { type: 'string' },
      days: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            day: { type: 'string' },
            focus: { type: 'string' },
            exercises: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  setsReps: { type: 'string' },
                  equipmentUsed: { type: 'string' },
                  cue: { type: 'string' },
                },
                required: ['name', 'setsReps', 'equipmentUsed', 'cue'],
              },
            },
          },
          required: ['day', 'focus', 'exercises'],
        },
      },
    },
    required: ['rationale', 'days'],
  };

  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  for (const model of modelsToTry) {
    try {
      let timeoutId;
      const interaction = await Promise.race([
        ai.interactions.create({
          model,
          system_instruction: systemInstruction,
          input: prompt,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: responseSchema,
          },
        }),
        new Promise((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error(`${model} request timed out`)), 45000);
        }),
      ]).finally(() => clearTimeout(timeoutId));

      const text = interaction?.output_text;
      if (!text) continue;
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.days) || parsed.days.length < 2) continue;

      const sanitizedDays = sanitizeDayPlan(
        parsed.days.slice(0, daysPerWeek),
        context,
        minExercisesPerDay
      );
      if (sanitizedDays.some((d) => d.exercises.length < minExercisesPerDay)) continue;

      const usedLabels = Array.from(
        new Set(sanitizedDays.flatMap((d) => d.exercises.map((e) => e.equipmentUsed)).filter(Boolean))
      );

      return {
        source: 'gemini-rag',
        modelUsed: model,
        bmiCategory: context.bmiCategory,
        rationale: String(parsed.rationale || ''),
        operationalEquipmentUsed: usedLabels,
        excludedEquipment: context.unavailable.map((u) => `${u.name} (${u.status})`),
        citations: context.citations.map((c) => ({ id: c.id, title: c.title, source: c.source })),
        days: sanitizedDays,
      };
    } catch (err) {
      console.warn(`[WorkoutRAG] ${model} failed:`, err.message);
    }
  }

  return buildDeterministicRagPlan({ goal, bmi, daysPerWeek, context });
}
