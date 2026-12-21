import {
  ActiveDungeon,
  ActiveDungeonExercise,
  DailyQuestState,
  DailyQuestTask,
  DatasetMovementType,
  DatasetMuscleGroup,
  GeneratedQuestPlan,
  HunterRank,
  MuscleGroup,
  PlannedQuestDay,
  PlayerCalibration,
  QuestExerciseTemplate,
  RadarStats,
  ScientificProtocol,
  TrainingEnvironment,
  TrainingInterest,
} from '../types/system';
import {
  AdaptedDatasetExercise,
  getHomeFilterMode,
  HomeFilterMode,
  prescribeDatasetExercise,
  queryExercisesForMuscle,
  resolveDemoMediaForDatasetExercise,
  toQuestExerciseTemplate,
} from './exerciseDatasetAdapter';

export const RANK_LADDER: HunterRank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

export const RANK_META: Record<
  HunterRank,
  { label: string; minLevel: number; title: string; colorClass: string }
> = {
  E: {
    label: 'E-Rank Awakened',
    minLevel: 1,
    title: 'Shadow Vessel Initiate',
    colorClass: 'text-slate-300 border-slate-500/50 bg-slate-900/70',
  },
  D: {
    label: 'D-Rank Striker',
    minLevel: 5,
    title: 'Iron Gate Breaker',
    colorClass: 'text-emerald-300 border-emerald-400/60 bg-emerald-950/50',
  },
  C: {
    label: 'C-Rank Vanguard',
    minLevel: 10,
    title: 'Hypertrophy Specialist',
    colorClass: 'text-[#00F0FF] border-[#00F0FF]/70 bg-[#0F1326]',
  },
  B: {
    label: 'B-Rank Commander',
    minLevel: 20,
    title: 'Abyssal Knight',
    colorClass: 'text-sky-300 border-sky-400/80 bg-sky-950/60',
  },
  A: {
    label: 'A-Rank Sovereign',
    minLevel: 35,
    title: 'Crimson Raid Elite',
    colorClass: 'text-amber-300 border-amber-400/80 bg-amber-950/50',
  },
  S: {
    label: 'S-Rank Shadow Monarch',
    minLevel: 50,
    title: 'Monarch of Hypertrophy',
    colorClass: 'text-[#C084FC] border-[#8A2BE2] bg-[#1A0F35]',
  },
};

export function getRankForLevel(level: number): HunterRank {
  if (level >= 50) return 'S';
  if (level >= 35) return 'A';
  if (level >= 20) return 'B';
  if (level >= 10) return 'C';
  if (level >= 5) return 'D';
  return 'E';
}

export function getStartingLevelForRank(rank: HunterRank): number {
  return RANK_META[rank].minLevel;
}

export function getXpForNextLevel(level: number): number {
  return Math.round(140 + level * 42 + Math.pow(level, 1.28) * 16);
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeScientificProtocol(calibration: PlayerCalibration): ScientificProtocol {
  const { daysPerWeek, durationMin, environment, interest, homeGear } = calibration;

  const isDumbbellOnly =
    environment === 'home' &&
    homeGear.includes('dumbbells') &&
    !homeGear.includes('bodyweight');
  const isNoEquipmentHome =
    environment === 'home' && !homeGear.includes('dumbbells');
  const envLabel =
    environment === 'home'
      ? isDumbbellOnly
        ? 'dumbbell-only home'
        : isNoEquipmentHome
        ? 'no-equipment home'
        : 'bw + dumbbell home'
      : 'gym';

  const interestLabel =
    interest === 'hypertrophy'
      ? 'hypertrophy'
      : interest === 'strength'
      ? 'strength'
      : 'fat loss';

  let mevSetsPerWeek = 12;
  let rirRange = '1-2';
  let rpeRange = '8-9';
  let methodologyLabel = 'PROGRESSIVE OVERLOAD';
  let restSecondsDefault = 120;

  if (interest === 'hypertrophy') {
    if (daysPerWeek <= 3) {
      mevSetsPerWeek = durationMin >= 60 ? 12 : 10;
    } else if (daysPerWeek === 4) {
      mevSetsPerWeek = durationMin >= 60 ? 13 : 12;
    } else {
      mevSetsPerWeek = durationMin >= 60 ? 14 : 13;
    }
    rirRange = '0-2';
    rpeRange = '8-9.5';
    methodologyLabel = 'PROGRESSIVE OVERLOAD';
    restSecondsDefault = 120;
  } else if (interest === 'strength') {
    mevSetsPerWeek = daysPerWeek >= 5 ? 12 : 10;
    rirRange = '2';
    rpeRange = '8';
    methodologyLabel = 'NEURAL OVERLOAD';
    restSecondsDefault = 150;
  } else {
    mevSetsPerWeek = daysPerWeek >= 5 ? 12 : 10;
    rirRange = '1-2';
    rpeRange = '8-9';
    methodologyLabel = 'METABOLIC DENSITY';
    restSecondsDefault = 60;
  }

  let splitTitle = 'Upper / Lower "Gate" Split';
  let splitSubtitle = 'Push-Dominant • Lower/Core • Pull-Dominant • Unilateral Lower';
  if (daysPerWeek <= 3) {
    splitTitle = 'Full-Body "Gate" Circuit';
    splitSubtitle = `${daysPerWeek}x/wk High-Efficiency Compound Circuit`;
  } else if (daysPerWeek >= 5) {
    splitTitle = 'Push / Pull / Legs "Gate" Split';
    splitSubtitle = `${daysPerWeek}x/wk High-Frequency Hypertrophy Rotation`;
  }

  const summaryLine = `MEV ${mevSetsPerWeek} SETS / RIR ${rirRange} / ${methodologyLabel}`;
  const subtext = `Minimum Effective Volume tailored to ${daysPerWeek} days/wk ${envLabel} ${interestLabel} from the 80-exercise protocol.`;

  return {
    mevSetsPerWeek,
    rirRange,
    rpeRange,
    methodologyLabel,
    summaryLine,
    subtext,
    splitTitle,
    splitSubtitle,
    restSecondsDefault,
  };
}

function mapSecondaryTokenToGroup(token: string): MuscleGroup | null {
  const s = token.toLowerCase();
  if (s.includes('chest')) return 'Chest';
  if (s.includes('lat') || s.includes('trap') || s.includes('rhomboid') || s.includes('back')) {
    return 'Back';
  }
  if (s.includes('deltoid') || s.includes('shoulder') || s.includes('rotator')) {
    return 'Shoulders';
  }
  if (s.includes('quad') || s.includes('calves') || s.includes('calf')) return 'Quads';
  if (s.includes('hamstring') || s.includes('glute')) return 'Hamstrings';
  if (s.includes('bicep') || s.includes('tricep') || s.includes('brachialis') || s.includes('forearm')) {
    return 'Arms';
  }
  if (s.includes('core') || s.includes('oblique') || s.includes('hip')) return 'Core';
  return null;
}

function computeDayVolume(
  exercises: QuestExerciseTemplate[]
): Partial<Record<MuscleGroup, number>> {
  const vol: Partial<Record<MuscleGroup, number>> = {};

  for (const ex of exercises) {
    const primary = ex.primaryMuscles[0];
    if (primary) {
      vol[primary] = (vol[primary] ?? 0) + ex.sets;
    }

    const creditedSecondary = new Set<MuscleGroup>();
    for (const sec of ex.secondaryMuscles ?? []) {
      const mapped = mapSecondaryTokenToGroup(sec);
      if (mapped && mapped !== primary && !creditedSecondary.has(mapped)) {
        creditedSecondary.add(mapped);
        vol[mapped] = (vol[mapped] ?? 0) + Math.ceil(ex.sets * 0.5);
      }
    }
  }

  return vol;
}

interface DaySlotSpec {
  muscle: DatasetMuscleGroup;
  preferType?: DatasetMovementType;
}

function pickDayExercises(
  slots: DaySlotSpec[],
  mode: HomeFilterMode,
  calibration: PlayerCalibration,
  weekUsedIds: Set<string>
): QuestExerciseTemplate[] {
  const maxCount =
    calibration.durationMin <= 30
      ? 4
      : calibration.durationMin === 45
      ? 5
      : calibration.durationMin === 60
      ? 6
      : 6;

  const chosenSlots = slots.slice(0, maxCount);
  const dayUsedIds = new Set<string>();
  const templates: QuestExerciseTemplate[] = [];

  chosenSlots.forEach((slot, index) => {
    const candidates = queryExercisesForMuscle(slot.muscle, mode, weekUsedIds);

    // Filter out movements already chosen today unless exhausted
    let pool = candidates.filter((c) => !dayUsedIds.has(c.exercise.id));
    if (pool.length === 0) {
      pool = candidates;
    }

    // Prefer requested movement_type (Compound vs Isolation) if available
    if (slot.preferType) {
      const byType = pool.filter((c) => c.exercise.movement_type === slot.preferType);
      if (byType.length > 0) {
        pool = byType;
      }
    }

    const pick = pool[0];
    if (!pick) return;

    dayUsedIds.add(pick.exercise.id);
    weekUsedIds.add(pick.exercise.id);
    templates.push(
      toQuestExerciseTemplate(
        pick.exercise,
        calibration,
        index + 1,
        pick.isSecondaryFallback
      )
    );
  });

  return templates;
}

function buildPlanDays(
  calibration: PlayerCalibration,
  _protocol: ScientificProtocol
): PlannedQuestDay[] {
  const { daysPerWeek, durationMin } = calibration;
  const mode = getHomeFilterMode(calibration);
  const weekUsedIds = new Set<string>();

  const makeDay = (
    dayNumber: number,
    title: string,
    focusLabel: string,
    slots: DaySlotSpec[]
  ): PlannedQuestDay => {
    const exercises = pickDayExercises(slots, mode, calibration, weekUsedIds);
    const totalSets = exercises.reduce((acc, ex) => acc + ex.sets, 0);
    return {
      dayNumber,
      dayCode: `GATE 0${dayNumber}`,
      title,
      focusLabel,
      estimatedMinutes: durationMin,
      totalSets,
      exercises,
      muscleVolume: computeDayVolume(exercises),
    };
  };

  // 2-3 DAYS: Full-Body "Gate" Circuit
  if (daysPerWeek <= 3) {
    const configs: Array<{ title: string; focus: string; slots: DaySlotSpec[] }> = [
      {
        title: 'Full-Body Gate Circuit A',
        focus: 'Chest / Back / Quads / Biceps / Core',
        slots: [
          { muscle: 'Chest', preferType: 'Compound' },
          { muscle: 'Back', preferType: 'Compound' },
          { muscle: 'Quads', preferType: 'Compound' },
          { muscle: 'Biceps' }, // Triggers BW secondary fallback (Chin-Ups / Inverted Rows) when no gear
          { muscle: 'Core' },
          { muscle: 'Triceps' },
        ],
      },
      {
        title: 'Full-Body Gate Circuit B',
        focus: 'Shoulders / Posterior / Rows / Arms',
        slots: [
          { muscle: 'Shoulders', preferType: 'Compound' },
          { muscle: 'Hamstrings', preferType: 'Compound' },
          { muscle: 'Back', preferType: 'Compound' },
          { muscle: 'Triceps' },
          { muscle: 'Calves' },
          { muscle: 'Core' },
        ],
      },
      {
        title: 'Full-Body Gate Circuit C',
        focus: 'Chest / Glutes / Quads / Shoulders',
        slots: [
          { muscle: 'Chest', preferType: 'Compound' },
          { muscle: 'Quads', preferType: 'Compound' },
          { muscle: 'Glutes' },
          { muscle: 'Shoulders' },
          { muscle: 'Core' },
          { muscle: 'Biceps' },
        ],
      },
    ];

    return configs
      .slice(0, daysPerWeek)
      .map((cfg, idx) => makeDay(idx + 1, cfg.title, cfg.focus, cfg.slots));
  }

  // 4 DAYS: Upper / Lower "Gate" Split
  if (daysPerWeek === 4) {
    return [
      makeDay(1, 'Upper Push-Dominant', 'Chest / Shoulders / Triceps / Core', [
        { muscle: 'Chest', preferType: 'Compound' },
        { muscle: 'Shoulders', preferType: 'Compound' },
        { muscle: 'Chest', preferType: 'Isolation' },
        { muscle: 'Triceps' },
        { muscle: 'Shoulders', preferType: 'Isolation' },
        { muscle: 'Core' },
      ]),
      makeDay(2, 'Lower / Core', 'Quads / Hamstrings / Glutes / Calves', [
        { muscle: 'Quads', preferType: 'Compound' },
        { muscle: 'Hamstrings', preferType: 'Compound' },
        { muscle: 'Glutes' },
        { muscle: 'Calves' },
        { muscle: 'Core' },
        { muscle: 'Core' },
      ]),
      makeDay(3, 'Upper Pull-Dominant', 'Back / Biceps / Rear Delts / Core', [
        { muscle: 'Back', preferType: 'Compound' },
        { muscle: 'Back', preferType: 'Compound' },
        { muscle: 'Biceps' }, // Auto-assigns Chin-Ups / Inverted Rows under BW-only
        { muscle: 'Shoulders', preferType: 'Isolation' },
        { muscle: 'Core' },
        { muscle: 'Triceps' },
      ]),
      makeDay(4, 'Unilateral Lower Body', 'Legs / Glutes / Posterior / Calves', [
        { muscle: 'Quads', preferType: 'Compound' },
        { muscle: 'Hamstrings', preferType: 'Isolation' },
        { muscle: 'Glutes' },
        { muscle: 'Calves' },
        { muscle: 'Core' },
        { muscle: 'Back' },
      ]),
    ];
  }

  // 5-6 DAYS: Push / Pull / Legs "Gate" Split
  const pplConfigs: Array<{ title: string; focus: string; slots: DaySlotSpec[] }> = [
    {
      title: 'Push Gate — Anterior Armor',
      focus: 'Chest / Shoulders / Triceps',
      slots: [
        { muscle: 'Chest', preferType: 'Compound' },
        { muscle: 'Shoulders', preferType: 'Compound' },
        { muscle: 'Chest', preferType: 'Isolation' },
        { muscle: 'Triceps' },
        { muscle: 'Shoulders', preferType: 'Isolation' },
        { muscle: 'Core' },
      ],
    },
    {
      title: 'Pull Gate — Shadow Wings',
      focus: 'Back / Biceps / Rear Delts',
      slots: [
        { muscle: 'Back', preferType: 'Compound' },
        { muscle: 'Back', preferType: 'Compound' },
        { muscle: 'Biceps' },
        { muscle: 'Shoulders', preferType: 'Isolation' },
        { muscle: 'Core' },
        { muscle: 'Back' },
      ],
    },
    {
      title: 'Legs Gate — Monarch Foundation',
      focus: 'Quads / Hamstrings / Glutes / Calves',
      slots: [
        { muscle: 'Quads', preferType: 'Compound' },
        { muscle: 'Hamstrings', preferType: 'Compound' },
        { muscle: 'Glutes' },
        { muscle: 'Calves' },
        { muscle: 'Core' },
        { muscle: 'Quads', preferType: 'Isolation' },
      ],
    },
    {
      title: 'Push Gate II — Hypertrophy Pump',
      focus: 'Shoulders / Chest / Triceps / Core',
      slots: [
        { muscle: 'Shoulders', preferType: 'Compound' },
        { muscle: 'Chest', preferType: 'Compound' },
        { muscle: 'Triceps' },
        { muscle: 'Chest', preferType: 'Isolation' },
        { muscle: 'Core' },
        { muscle: 'Shoulders', preferType: 'Isolation' },
      ],
    },
    {
      title: 'Pull Gate II — Thickness & Peak',
      focus: 'Rows / Pull-Ups / Biceps / Core',
      slots: [
        { muscle: 'Back', preferType: 'Compound' },
        { muscle: 'Biceps' },
        { muscle: 'Back', preferType: 'Compound' },
        { muscle: 'Shoulders', preferType: 'Isolation' },
        { muscle: 'Core' },
        { muscle: 'Core' },
      ],
    },
    {
      title: 'Legs Gate II — Unilateral Surge',
      focus: 'Single-Leg / Hamstrings / Calves',
      slots: [
        { muscle: 'Quads', preferType: 'Compound' },
        { muscle: 'Hamstrings', preferType: 'Isolation' },
        { muscle: 'Glutes' },
        { muscle: 'Calves' },
        { muscle: 'Core' },
        { muscle: 'Hamstrings', preferType: 'Compound' },
      ],
    },
  ];

  return pplConfigs
    .slice(0, daysPerWeek)
    .map((cfg, idx) => makeDay(idx + 1, cfg.title, cfg.focus, cfg.slots));
}

export function generateQuestPlan(calibration: PlayerCalibration): GeneratedQuestPlan {
  const protocol = computeScientificProtocol(calibration);
  const days = buildPlanDays(calibration, protocol);

  const weeklyMuscleVolume: Record<MuscleGroup, number> = {
    Chest: 0,
    Back: 0,
    Shoulders: 0,
    Quads: 0,
    Hamstrings: 0,
    Arms: 0,
    Core: 0,
  };

  for (const day of days) {
    (Object.keys(day.muscleVolume) as MuscleGroup[]).forEach((muscle) => {
      weeklyMuscleVolume[muscle] += day.muscleVolume[muscle] ?? 0;
    });
  }

  return {
    id: `quest-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    calibrationSnapshot: { ...calibration },
    protocol,
    splitName: protocol.splitTitle,
    days,
    weeklyMuscleVolume,
  };
}

const GATE_BOSS_POOL = [
  { name: 'Steel-Fanged Kasaka', title: 'Guardian of the Instant Gate' },
  { name: 'Blood-Red Commander Igris', title: 'Sovereign of the Empty Throne' },
  { name: 'Ice Elf Lord Baruka', title: 'Frost Blade Warden' },
  { name: 'High Shaman Kargalgan', title: 'Master of Gravity Hymns' },
  { name: 'Ant King Beru', title: 'Jeju Island Apex Predator' },
];

export function createDungeonExerciseFromDataset(
  ex: AdaptedDatasetExercise,
  calibration: PlayerCalibration,
  existingCompletedCount = 0
): ActiveDungeonExercise {
  const rx = prescribeDatasetExercise(ex, calibration);
  const isWeighted = ex.equipment !== 'Bodyweight';
  const suggestedLoad = isWeighted
    ? Math.max(6, Math.round((calibration.weightKg * 0.22) / 2) * 2)
    : 0;
  const loadLabel = isWeighted ? `${suggestedLoad} KG` : 'BW';

  return {
    id: ex.id,
    name: ex.name,
    equipmentLabel: ex.equipmentLabel,
    isHomeCompatible: ex.isHomeCompatible,
    datasetEquipment: ex.equipment,
    movementType: ex.movement_type,
    primaryMuscleLabel: ex.primary_muscle,
    secondaryMuscles: ex.secondary_muscles,
    primaryMuscles: [ex.muscleGroup],
    repRange: rx.repRange,
    targetRir: rx.targetRir,
    targetRpe: rx.targetRpe,
    restSeconds: rx.restSeconds,
    progressionRule: ex.progressionRule,
    formCue: ex.formCue,
    mediaKey: ex.mediaKey,
    customMedia: resolveDemoMediaForDatasetExercise(ex),
    sets: Array.from({ length: rx.sets }, (_, idx) => ({
      setNumber: idx + 1,
      targetReps: rx.targetReps,
      completedReps: rx.targetReps,
      loadLabel,
      loadKg: suggestedLoad,
      targetRir: rx.targetRir,
      completed: idx < existingCompletedCount,
    })),
  };
}

export function createActiveDungeonFromDay(
  day: PlannedQuestDay,
  rank: HunterRank,
  environment: TrainingEnvironment,
  interest: TrainingInterest,
  weightKg: number
): ActiveDungeon {
  const envWord = environment === 'home' ? 'HOME' : 'GYM';
  const interestWord =
    interest === 'hypertrophy'
      ? 'HYPERTROPHY'
      : interest === 'strength'
      ? 'STRENGTH'
      : 'FAT LOSS';

  const boss = GATE_BOSS_POOL[(day.dayNumber - 1) % GATE_BOSS_POOL.length];

  const exercises: ActiveDungeonExercise[] = day.exercises.map((ex) => {
    const isWeighted =
      ex.datasetEquipment !== undefined
        ? ex.datasetEquipment !== 'Bodyweight'
        : ex.environment === 'gym' || ex.equipmentLabel.includes('DUMBBELL');
    const suggestedLoad = isWeighted
      ? Math.max(8, Math.round((weightKg * 0.24) / 2) * 2)
      : 0;
    const loadLabel = isWeighted ? `${suggestedLoad} KG` : 'BW';

    return {
      id: ex.id,
      name: ex.name,
      equipmentLabel: ex.equipmentLabel,
      isHomeCompatible: ex.isHomeCompatible,
      datasetEquipment: ex.datasetEquipment,
      movementType: ex.movementType,
      primaryMuscleLabel: ex.primaryMuscleLabel,
      secondaryMuscles: ex.secondaryMuscles,
      primaryMuscles: ex.primaryMuscles,
      repRange: ex.repRange,
      targetRir: ex.targetRir,
      targetRpe: ex.targetRpe,
      restSeconds: ex.restSeconds,
      progressionRule: ex.progressionRule,
      formCue: ex.formCue,
      mediaKey: ex.mediaKey,
      sets: Array.from({ length: ex.sets }, (_, idx) => ({
        setNumber: idx + 1,
        targetReps: ex.targetReps,
        completedReps: ex.targetReps,
        loadLabel,
        loadKg: suggestedLoad,
        targetRir: ex.targetRir,
        completed: false,
      })),
    };
  });

  const totalSets = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

  return {
    id: `dungeon-${Date.now()}`,
    dayNumber: day.dayNumber,
    headerTitle: `ACTIVE DUNGEON: [RANK ${rank}] ${envWord} ${interestWord}`,
    questTitle: day.title,
    rank,
    environment,
    interest,
    startedAt: new Date().toISOString(),
    bossName: boss.name,
    bossTitle: boss.title,
    exercises,
    xpReward: Math.round(140 + totalSets * 14 + RANK_LADDER.indexOf(rank) * 45),
  };
}

export function createInitialDailyQuest(dateKey = getTodayDateKey()): DailyQuestState {
  const tasks: DailyQuestTask[] = [
    {
      id: 'pushups',
      label: 'Push-ups',
      category: 'conditioning',
      unit: 'reps',
      current: 0,
      target: 100,
      step: 25,
      statBoost: 'STR',
    },
    {
      id: 'squats',
      label: 'Squats',
      category: 'conditioning',
      unit: 'reps',
      current: 0,
      target: 100,
      step: 25,
      statBoost: 'HYP',
    },
    {
      id: 'situps',
      label: 'Sit-ups',
      category: 'conditioning',
      unit: 'reps',
      current: 0,
      target: 100,
      step: 25,
      statBoost: 'CON',
    },
    {
      id: 'hydration',
      label: 'Hydration Protocol',
      category: 'recovery',
      unit: 'L',
      current: 0,
      target: 3,
      step: 1,
      statBoost: 'REC',
    },
  ];

  return {
    dateKey,
    tasks,
    completed: false,
    rewardClaimed: false,
    penaltyZoneActive: false,
  };
}

export function createBaselineRadarStats(rank: HunterRank): RadarStats {
  const bonus = RANK_LADDER.indexOf(rank) * 10;
  return {
    STR: Math.min(99, 28 + bonus),
    HYP: Math.min(99, 32 + bonus),
    CON: Math.min(99, 25 + bonus),
    REC: Math.min(99, 30 + bonus),
  };
}
