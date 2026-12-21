import {
  ActiveDungeon,
  MuscleGroup,
  MuscleRecoveryEntry,
  PlayerCalibration,
} from '../types/system';

export interface MacroTargets {
  proteinGrams: number;
  calories: number;
  carbsGrams: number;
  fatsGrams: number;
  bmr: number;
}

export function computeMacroTargets(calibration: PlayerCalibration): MacroTargets {
  const { weightKg, heightCm, daysPerWeek, interest } = calibration;
  // Mifflin-St Jeor baseline (age 26 default estimate) + activity multiplier
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * 26 + 5);
  const activityFactor =
    daysPerWeek >= 5 ? 1.62 : daysPerWeek === 4 ? 1.52 : 1.42;
  const tdee = Math.round(bmr * activityFactor);

  let calories = tdee;
  let proteinPerKg = 2.0;

  if (interest === 'hypertrophy') {
    calories = tdee + 220;
    proteinPerKg = 2.0;
  } else if (interest === 'strength') {
    calories = tdee + 150;
    proteinPerKg = 1.9;
  } else {
    calories = Math.max(1500, tdee - 380);
    proteinPerKg = 2.2;
  }

  const proteinGrams = Math.round(weightKg * proteinPerKg);
  const fatsGrams = Math.round((calories * 0.25) / 9);
  const carbsGrams = Math.max(
    60,
    Math.round((calories - proteinGrams * 4 - fatsGrams * 9) / 4)
  );

  return {
    proteinGrams,
    calories,
    carbsGrams,
    fatsGrams,
    bmr,
  };
}

export const ALL_MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Core',
  'Quads',
  'Hamstrings',
];

export function createInitialMuscleRecovery(): Record<MuscleGroup, MuscleRecoveryEntry> {
  return {
    Chest: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
    Back: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
    Shoulders: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
    Arms: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
    Core: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
    Quads: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
    Hamstrings: { level: 'ready', setsLast7Days: 0, lastTrainedAt: null },
  };
}

export function refreshMuscleRecoveryByTime(
  current: Record<MuscleGroup, MuscleRecoveryEntry>
): Record<MuscleGroup, MuscleRecoveryEntry> {
  const now = Date.now();
  const next = { ...current };
  for (const m of ALL_MUSCLE_GROUPS) {
    const entry = next[m];
    if (!entry?.lastTrainedAt) {
      next[m] = { level: 'ready', setsLast7Days: entry?.setsLast7Days ?? 0, lastTrainedAt: null };
      continue;
    }
    const hours = (now - new Date(entry.lastTrainedAt).getTime()) / (1000 * 60 * 60);
    if (hours >= 48) {
      next[m] = { ...entry, level: 'ready' };
    } else if (hours >= 20 && entry.level === 'fatigued') {
      next[m] = { ...entry, level: 'stimulated' };
    }
  }
  return next;
}

export function applyDungeonToRecovery(
  current: Record<MuscleGroup, MuscleRecoveryEntry>,
  dungeon: ActiveDungeon
): Record<MuscleGroup, MuscleRecoveryEntry> {
  const addedSets: Partial<Record<MuscleGroup, number>> = {};
  for (const ex of dungeon.exercises) {
    const done = ex.sets.filter((s) => s.completed).length;
    if (done === 0) continue;
    ex.primaryMuscles.forEach((m, idx) => {
      const credit = idx === 0 ? done : Math.ceil(done * 0.5);
      addedSets[m] = (addedSets[m] ?? 0) + credit;
    });
  }

  const nowIso = new Date().toISOString();
  const next = { ...current };
  for (const m of ALL_MUSCLE_GROUPS) {
    const delta = addedSets[m] ?? 0;
    if (delta === 0) continue;
    const prev = next[m];
    const total = Math.min(24, (prev?.setsLast7Days ?? 0) + delta);
    next[m] = {
      level: delta >= 4 ? 'fatigued' : 'stimulated',
      setsLast7Days: total,
      lastTrainedAt: nowIso,
    };
  }
  return next;
}
