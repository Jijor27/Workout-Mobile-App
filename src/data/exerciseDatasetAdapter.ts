import rawDataset from './gym_exercises_dataset.json';
import { EXERCISE_MEDIA_MAP, ExerciseMediaMeta } from './exerciseMedia';
import {
  DatasetEquipment,
  DatasetMovementType,
  DatasetMuscleGroup,
  MuscleGroup,
  PlayerCalibration,
  QuestExerciseTemplate,
  TrainingEnvironment,
} from '../types/system';

interface RawDatasetItem {
  name: string;
  primary_muscle: string;
  secondary_muscles: string[];
  equipment: string;
  movement_type: string;
}

export type HomeFilterMode =
  | 'no_equipment'
  | 'dumbbell_only'
  | 'home_gear'
  | 'gym_all';

export interface AdaptedDatasetExercise {
  id: string;
  name: string;
  primary_muscle: DatasetMuscleGroup;
  secondary_muscles: string[];
  equipment: DatasetEquipment;
  movement_type: DatasetMovementType;
  isHomeCompatible: boolean;
  environment: TrainingEnvironment;
  equipmentLabel: string;
  muscleGroup: MuscleGroup;
  movementPattern: QuestExerciseTemplate['movementPattern'];
  mediaKey: string;
  formCue: string;
  progressionRule: string;
}

export interface PrescribeResult {
  sets: number;
  repRange: string;
  targetReps: number;
  targetRir: string;
  targetRpe: string;
  restSeconds: number;
}

export const DATASET_MUSCLE_FILTERS: ReadonlyArray<'All' | DatasetMuscleGroup> = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Biceps',
  'Triceps',
  'Core',
];

export const DATASET_EQUIPMENT_FILTERS: ReadonlyArray<'All' | DatasetEquipment> = [
  'All',
  'Bodyweight',
  'Dumbbell',
  'Barbell',
  'Cable',
  'Machine',
];

const HOME_EQUIPMENT_SET = new Set<DatasetEquipment>(['Bodyweight', 'Dumbbell']);

const EQUIPMENT_SORT_PRIORITY: Record<DatasetEquipment, number> = {
  Bodyweight: 0,
  Dumbbell: 1,
  Barbell: 2,
  Cable: 3,
  Machine: 4,
};

function slugifyExerciseId(name: string): string {
  return `ds-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

function toMuscleGroup(primary: DatasetMuscleGroup): MuscleGroup {
  switch (primary) {
    case 'Chest':
      return 'Chest';
    case 'Back':
      return 'Back';
    case 'Shoulders':
      return 'Shoulders';
    case 'Quads':
    case 'Calves':
      return 'Quads';
    case 'Hamstrings':
    case 'Glutes':
      return 'Hamstrings';
    case 'Biceps':
    case 'Triceps':
      return 'Arms';
    case 'Core':
      return 'Core';
  }
}

function toMovementPattern(
  primary: DatasetMuscleGroup
): QuestExerciseTemplate['movementPattern'] {
  switch (primary) {
    case 'Chest':
    case 'Shoulders':
      return 'push';
    case 'Back':
      return 'pull';
    case 'Quads':
    case 'Calves':
      return 'legs_quad';
    case 'Hamstrings':
    case 'Glutes':
      return 'legs_hinge';
    case 'Biceps':
    case 'Triceps':
      return 'arms';
    case 'Core':
      return 'core';
  }
}

function matchMediaKey(
  name: string,
  primary: DatasetMuscleGroup,
  equipment: DatasetEquipment
): string {
  const n = name.toLowerCase();

  if (n.includes('pike push')) return 'home-pike-handstand-pushup';
  if (n.includes('handstand push')) return 'home-pike-handstand-pushup';
  if (n.includes('decline push')) return 'home-pseudo-planche-pushup';
  if (n.includes('close-grip push')) return 'home-shoulder-tap-pushup';
  if (n.includes('push-up')) return 'home-archer-deficit-pushup';
  if (n.includes('bench dip') || n.includes('chest dip')) return 'home-floor-tricep-dip';
  if (n.includes('chin-up')) return 'gym-lat-pulldown';
  if (n.includes('pull-up') || n.includes('pulldown')) return 'home-pullup-doorway-row';
  if (n.includes('inverted row')) return 'home-inverted-towel-row';
  if (n.includes('single-arm dumbbell row')) return 'gym-chest-supported-row';
  if (n.includes('row')) return 'gym-chest-supported-row';
  if (n.includes('bulgarian split squat')) return 'home-bulgarian-split-squat';
  if (n.includes('lunge') || n.includes('step-up')) return 'home-bw-split-squat';
  if (n.includes('nordic') || n.includes('glute-ham') || n.includes('leg curl')) {
    return 'home-nordic-hamstring-slider';
  }
  if (n.includes('romanian deadlift') || n.includes('stiff-legged') || n.includes('pull-through')) {
    return 'gym-rdl';
  }
  if (n.includes('squat') || n.includes('leg press') || n.includes('leg extension')) {
    return equipment === 'Bodyweight' ? 'home-bw-split-squat' : 'gym-hack-squat';
  }
  if (n.includes('hammer curl')) return 'gym-incline-curl';
  if (n.includes('curl')) return 'home-towel-band-curl';
  if (n.includes('skull crusher')) return 'gym-rope-pushdown';
  if (n.includes('tricep') || n.includes('pushdown')) return 'home-overhead-band-tricep';
  if (n.includes('lateral raise') || n.includes('front raise') || n.includes('rear delt') || n.includes('face pull') || n.includes('reverse pec')) {
    return 'home-band-lateral-raise';
  }
  if (n.includes('shoulder press') || n.includes('dumbbell press') || n.includes('barbell press')) {
    return 'gym-overhead-press';
  }
  if (n.includes('bench press') || n.includes('chest press')) return 'gym-incline-db-press';
  if (n.includes('fly') || n.includes('crossover') || n.includes('pullover')) return 'gym-cable-fly';
  if (n.includes('hanging leg raise')) return 'home-hanging-leg-raise';
  if (
    n.includes('plank') ||
    n.includes('crunch') ||
    n.includes('twist') ||
    n.includes('rollout') ||
    n.includes('climber') ||
    n.includes('woodchopper') ||
    n.includes('side bend')
  ) {
    return 'home-floor-leg-raise';
  }

  switch (primary) {
    case 'Chest':
      return equipment === 'Bodyweight' ? 'home-archer-deficit-pushup' : 'gym-incline-db-press';
    case 'Back':
      return equipment === 'Bodyweight' ? 'home-pullup-doorway-row' : 'gym-chest-supported-row';
    case 'Shoulders':
      return equipment === 'Bodyweight' ? 'home-pike-handstand-pushup' : 'gym-overhead-press';
    case 'Quads':
    case 'Calves':
      return equipment === 'Bodyweight' ? 'home-bw-split-squat' : 'gym-hack-squat';
    case 'Hamstrings':
    case 'Glutes':
      return equipment === 'Bodyweight' ? 'home-nordic-hamstring-slider' : 'gym-rdl';
    case 'Biceps':
      return 'home-towel-band-curl';
    case 'Triceps':
      return 'home-overhead-band-tricep';
    case 'Core':
      return 'home-floor-leg-raise';
  }
}

function buildFormCue(item: RawDatasetItem): string {
  const eq = item.equipment;
  const mt = item.movement_type;
  const secondaryNote =
    item.secondary_muscles.length > 0
      ? `Secondary synergy: ${item.secondary_muscles.join(', ')}.`
      : `Strict ${item.primary_muscle.toLowerCase()} isolation line.`;

  if (mt === 'Compound') {
    return `Control a 2–3s eccentric, brace core tight, and drive powerfully through ${item.primary_muscle}. ${secondaryNote}`;
  }
  return `Eliminate momentum (${eq}) and pause 1s at peak contraction for ${item.primary_muscle}. ${secondaryNote}`;
}

function buildProgressionRule(item: RawDatasetItem): string {
  if (item.equipment === 'Bodyweight') {
    return item.movement_type === 'Compound'
      ? 'Hit top reps cleanly @ 1-2 RIR, then slow eccentric tempo (3s) or elevate range.'
      : 'Accumulate full sets @ 0-1 RIR with paused peak squeeze before adding reps.';
  }
  return item.movement_type === 'Compound'
    ? 'Once all 4 sets reach 12 reps @ 1-2 RIR, increase load by +2.5–5 kg.'
    : 'Progress load in small increments once 18 controlled reps are completed @ 0-1 RIR.';
}

const parsedList: RawDatasetItem[] = (
  rawDataset as { exercises: RawDatasetItem[] }
).exercises;

export const DATASET_EXERCISES: AdaptedDatasetExercise[] = parsedList.map((item) => {
  const equipment = item.equipment as DatasetEquipment;
  const primary = item.primary_muscle as DatasetMuscleGroup;
  const movement_type = item.movement_type as DatasetMovementType;
  const isHomeCompatible = HOME_EQUIPMENT_SET.has(equipment);

  return {
    id: slugifyExerciseId(item.name),
    name: item.name,
    primary_muscle: primary,
    secondary_muscles: item.secondary_muscles ?? [],
    equipment,
    movement_type,
    isHomeCompatible,
    environment: isHomeCompatible ? 'home' : 'gym',
    equipmentLabel: equipment.toUpperCase(),
    muscleGroup: toMuscleGroup(primary),
    movementPattern: toMovementPattern(primary),
    mediaKey: matchMediaKey(item.name, primary, equipment),
    formCue: buildFormCue(item),
    progressionRule: buildProgressionRule(item),
  };
});

export const DATASET_COUNTS = {
  total: DATASET_EXERCISES.length,
  homeTotal: DATASET_EXERCISES.filter((e) => e.isHomeCompatible).length,
  bodyweightTotal: DATASET_EXERCISES.filter((e) => e.equipment === 'Bodyweight').length,
  dumbbellTotal: DATASET_EXERCISES.filter((e) => e.equipment === 'Dumbbell').length,
  gymTotal: DATASET_EXERCISES.filter((e) => !e.isHomeCompatible).length,
};

export function findDatasetExerciseByIdOrName(
  idOrName: string
): AdaptedDatasetExercise | undefined {
  const lower = idOrName.toLowerCase();
  return DATASET_EXERCISES.find(
    (e) => e.id === idOrName || e.name.toLowerCase() === lower
  );
}

export function getHomeFilterMode(calibration: PlayerCalibration): HomeFilterMode {
  if (calibration.environment === 'gym') return 'gym_all';
  const hasDumbbells = calibration.homeGear.includes('dumbbells');
  const hasBodyweight = calibration.homeGear.includes('bodyweight');
  if (hasDumbbells && !hasBodyweight) return 'dumbbell_only';
  if (hasDumbbells) return 'home_gear';
  return 'no_equipment';
}

export function filterPoolByMode(mode: HomeFilterMode): AdaptedDatasetExercise[] {
  if (mode === 'no_equipment') {
    return DATASET_EXERCISES.filter((e) => e.equipment === 'Bodyweight');
  }
  if (mode === 'dumbbell_only') {
    return DATASET_EXERCISES.filter((e) => e.equipment === 'Dumbbell');
  }
  if (mode === 'home_gear') {
    return DATASET_EXERCISES.filter(
      (e) => e.equipment === 'Bodyweight' || e.equipment === 'Dumbbell'
    );
  }
  return DATASET_EXERCISES;
}

/**
 * Dynamic scientific prescription driven by training goal (`interest`) and `movement_type`.
 */
export function prescribeDatasetExercise(
  exercise: AdaptedDatasetExercise,
  calibration: PlayerCalibration
): PrescribeResult {
  const isCompound = exercise.movement_type === 'Compound';

  if (calibration.interest === 'strength') {
    return isCompound
      ? {
          sets: calibration.durationMin >= 60 ? 5 : 4,
          repRange: '5-8',
          targetReps: 6,
          targetRir: '2',
          targetRpe: '8',
          restSeconds: 150,
        }
      : {
          sets: 3,
          repRange: '10-12',
          targetReps: 11,
          targetRir: '1-2',
          targetRpe: '8-9',
          restSeconds: 90,
        };
  }

  if (calibration.interest === 'fat_loss') {
    return isCompound
      ? {
          sets: 3,
          repRange: '10-15',
          targetReps: 12,
          targetRir: '1-2',
          targetRpe: '8-9',
          restSeconds: 60,
        }
      : {
          sets: 3,
          repRange: '15-20',
          targetReps: 18,
          targetRir: '0-1',
          targetRpe: '9',
          restSeconds: 45,
        };
  }

  // HYPERTROPHY exact prescription spec:
  // Compound = 4 sets, 8-12 reps, 1-2 RIR, 120s rest
  // Isolation = 3 sets, 12-18 reps, 0-1 RIR, 75s rest
  return isCompound
    ? {
        sets: 4,
        repRange: '8-12',
        targetReps: 10,
        targetRir: '1-2',
        targetRpe: '8-9',
        restSeconds: 120,
      }
    : {
        sets: 3,
        repRange: '12-18',
        targetReps: 15,
        targetRir: '0-1',
        targetRpe: '9-10',
        restSeconds: 75,
      };
}

const SECONDARY_SYNONYMS: Record<DatasetMuscleGroup, string[]> = {
  Chest: ['chest', 'upper chest'],
  Back: ['lats', 'traps', 'rhomboids', 'upper back', 'lower back', 'back'],
  Shoulders: ['anterior deltoids', 'rear deltoids', 'shoulders'],
  Quads: ['quads', 'quadriceps'],
  Hamstrings: ['hamstrings'],
  Glutes: ['glutes'],
  Calves: ['calves'],
  Biceps: ['biceps', 'brachialis'],
  Triceps: ['triceps'],
  Core: ['core', 'obliques', 'hip flexors'],
};

function matchesSecondaryMuscle(
  secondaryList: string[],
  targetMuscle: DatasetMuscleGroup
): number {
  const tokens = SECONDARY_SYNONYMS[targetMuscle];
  let bestRank = -1;
  secondaryList.forEach((sec, idx) => {
    const s = sec.toLowerCase();
    if (tokens.some((tok) => s === tok || s.includes(tok))) {
      // Lower index in secondary_muscles = stronger recruitment (e.g. Chin-Ups has Biceps at idx 0)
      const score = 10 - idx;
      if (score > bestRank) bestRank = score;
    }
  });
  return bestRank;
}

export interface MuscleQueryMatch {
  exercise: AdaptedDatasetExercise;
  isSecondaryFallback: boolean;
}

/**
 * Query dataset exercises by muscle & filter mode.
 * Includes automatic `secondary_muscles` fallback when a muscle (e.g. Biceps or Glutes)
 * has zero direct Bodyweight entries (auto-assigns Chin-Ups & Inverted Rows for Biceps BW).
 */
export function queryExercisesForMuscle(
  muscle: DatasetMuscleGroup,
  mode: HomeFilterMode,
  excludeIds?: Set<string>
): MuscleQueryMatch[] {
  const pool = filterPoolByMode(mode);

  const direct = pool.filter((e) => e.primary_muscle === muscle);
  if (direct.length > 0) {
    const sortedDirect = [...direct].sort((a, b) => {
      const aUsed = excludeIds?.has(a.id) ? 1 : 0;
      const bUsed = excludeIds?.has(b.id) ? 1 : 0;
      if (aUsed !== bUsed) return aUsed - bUsed;

      if (mode === 'gym_all') {
        // On Gym plans keep Gym-exclusive variety competitive while Home remains clean
        if (a.movement_type !== b.movement_type) {
          return a.movement_type === 'Compound' ? -1 : 1;
        }
        return a.isHomeCompatible === b.isHomeCompatible ? 0 : a.isHomeCompatible ? 1 : -1;
      }

      if (a.movement_type !== b.movement_type) {
        return a.movement_type === 'Compound' ? -1 : 1;
      }
      return 0;
    });

    return sortedDirect.map((exercise) => ({
      exercise,
      isSecondaryFallback: false,
    }));
  }

  // Secondary muscles fallback (e.g. Biceps -> Chin-Ups, Inverted Rows; Glutes -> Squats/Lunges)
  const secondaryMatches = pool
    .map((ex) => ({
      ex,
      score: matchesSecondaryMuscle(ex.secondary_muscles, muscle),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      // Prioritize explicit primary secondary-recruiter (e.g. Chin-Ups > Inverted Rows > Pull-Ups)
      if (muscle === 'Biceps') {
        const rankName = (n: string) =>
          n === 'Chin-Ups' ? 0 : n === 'Inverted Rows' ? 1 : n === 'Pull-Ups' ? 2 : 3;
        const diff = rankName(a.ex.name) - rankName(b.ex.name);
        if (diff !== 0) return diff;
      }
      const aUsed = excludeIds?.has(a.ex.id) ? 1 : 0;
      const bUsed = excludeIds?.has(b.ex.id) ? 1 : 0;
      if (aUsed !== bUsed) return aUsed - bUsed;
      if (b.score !== a.score) return b.score - a.score;
      return a.ex.movement_type === 'Compound' ? -1 : 1;
    });

  return secondaryMatches.map((entry) => ({
    exercise: entry.ex,
    isSecondaryFallback: true,
  }));
}

export function sortHomeCompatibleFirst(
  list: AdaptedDatasetExercise[]
): AdaptedDatasetExercise[] {
  return [...list].sort((a, b) => {
    if (a.isHomeCompatible !== b.isHomeCompatible) {
      return a.isHomeCompatible ? -1 : 1;
    }
    const eqDiff = EQUIPMENT_SORT_PRIORITY[a.equipment] - EQUIPMENT_SORT_PRIORITY[b.equipment];
    if (eqDiff !== 0) return eqDiff;
    return a.name.localeCompare(b.name);
  });
}

export function filterAndSortArchiveExercises(params: {
  search?: string;
  muscle?: 'All' | DatasetMuscleGroup;
  equipment?: 'All' | DatasetEquipment;
  activeMode?: HomeFilterMode;
  includeGymExercises?: boolean;
}): {
  direct: AdaptedDatasetExercise[];
  secondaryFallbacks: AdaptedDatasetExercise[];
} {
  const q = (params.search ?? '').trim().toLowerCase();
  const muscle = params.muscle ?? 'All';
  const equipment = params.equipment ?? 'All';
  const includeGym = params.includeGymExercises ?? true;
  const activeMode = params.activeMode ?? 'gym_all';

  const basePool = includeGym ? DATASET_EXERCISES : filterPoolByMode(activeMode);

  const matchesSearch = (ex: AdaptedDatasetExercise) =>
    !q ||
    ex.name.toLowerCase().includes(q) ||
    ex.primary_muscle.toLowerCase().includes(q) ||
    ex.equipment.toLowerCase().includes(q) ||
    ex.secondary_muscles.some((s) => s.toLowerCase().includes(q));

  const direct = sortHomeCompatibleFirst(
    basePool.filter((ex) => {
      if (muscle !== 'All' && ex.primary_muscle !== muscle) return false;
      if (equipment !== 'All' && ex.equipment !== equipment) return false;
      return matchesSearch(ex);
    })
  );

  let secondaryFallbacks: AdaptedDatasetExercise[] = [];
  if (muscle !== 'All' && direct.length === 0) {
    const mode: HomeFilterMode =
      !includeGym && activeMode !== 'gym_all'
        ? activeMode
        : equipment === 'Bodyweight'
        ? 'no_equipment'
        : equipment === 'Dumbbell'
        ? 'dumbbell_only'
        : 'gym_all';

    secondaryFallbacks = sortHomeCompatibleFirst(
      queryExercisesForMuscle(muscle, mode)
        .filter((m) =>
          equipment === 'All' ? true : m.exercise.equipment === equipment
        )
        .map((m) => m.exercise)
        .filter(matchesSearch)
    );
  }

  return { direct, secondaryFallbacks };
}

/**
 * Same-muscle alternatives for 1-tap mid-workout swapping in ActiveDungeonScreen.
 * Strictly obeys active home equipment allowlist unless `includeGymExercises` is enabled.
 */
export function getSameMuscleAlternatives(params: {
  currentNameOrId: string;
  primaryMuscle?: DatasetMuscleGroup;
  fallbackMuscleGroup?: MuscleGroup;
  preferredMode?: HomeFilterMode;
  includeGymExercises?: boolean;
}): Array<{ exercise: AdaptedDatasetExercise; isSecondaryFallback: boolean }> {
  const found = findDatasetExerciseByIdOrName(params.currentNameOrId);
  const targetDatasetMuscle: DatasetMuscleGroup =
    params.primaryMuscle ??
    found?.primary_muscle ??
    (params.fallbackMuscleGroup === 'Arms'
      ? 'Biceps'
      : params.fallbackMuscleGroup ?? 'Chest');

  const mode = params.preferredMode ?? 'home_gear';
  const includeGym = params.includeGymExercises ?? false;
  const effectivePool = includeGym ? DATASET_EXERCISES : filterPoolByMode(mode);

  const isNotCurrent = (e: AdaptedDatasetExercise) =>
    e.id !== found?.id &&
    e.name.toLowerCase() !== params.currentNameOrId.toLowerCase();

  // Direct same-muscle matches within effective pool
  const directMatches = sortHomeCompatibleFirst(
    effectivePool.filter(
      (e) => e.primary_muscle === targetDatasetMuscle && isNotCurrent(e)
    )
  );

  // Secondary-muscle fallbacks within effective pool (e.g. Dumbbell-only Hamstrings/Glutes -> Bulgarian Split Squat, Dumbbell Lunges; BW Biceps -> Chin-Ups, Inverted Rows)
  const secondaryFallbackMatches =
    directMatches.length === 0 || mode !== 'gym_all'
      ? queryExercisesForMuscle(
          targetDatasetMuscle,
          includeGym ? 'gym_all' : mode
        ).filter((m) => m.isSecondaryFallback && isNotCurrent(m.exercise))
      : [];

  const seen = new Set<string>();
  const combined: Array<{
    exercise: AdaptedDatasetExercise;
    isSecondaryFallback: boolean;
  }> = [];

  for (const ex of directMatches) {
    if (!seen.has(ex.id)) {
      seen.add(ex.id);
      combined.push({ exercise: ex, isSecondaryFallback: false });
    }
  }

  for (const m of secondaryFallbackMatches) {
    if (!seen.has(m.exercise.id)) {
      seen.add(m.exercise.id);
      combined.push(m);
    }
  }

  return combined.sort((a, b) => {
    if (a.exercise.isHomeCompatible !== b.exercise.isHomeCompatible) {
      return a.exercise.isHomeCompatible ? -1 : 1;
    }
    if (a.isSecondaryFallback !== b.isSecondaryFallback) {
      return a.isSecondaryFallback ? 1 : -1;
    }
    return 0;
  });
}

export function toQuestExerciseTemplate(
  ex: AdaptedDatasetExercise,
  calibration: PlayerCalibration,
  priorityOrder: number,
  isSecondaryFallback = false
): QuestExerciseTemplate {
  const rx = prescribeDatasetExercise(ex, calibration);

  return {
    id: ex.id,
    name: ex.name,
    environment: ex.environment,
    equipmentLabel: ex.equipmentLabel,
    isHomeCompatible: ex.isHomeCompatible,
    datasetEquipment: ex.equipment,
    movementType: ex.movement_type,
    primaryMuscleLabel: ex.primary_muscle,
    secondaryMuscles: ex.secondary_muscles,
    isSecondaryFallback,
    primaryMuscles: [ex.muscleGroup],
    movementPattern: ex.movementPattern,
    sets: rx.sets,
    repRange: rx.repRange,
    targetReps: rx.targetReps,
    targetRir: rx.targetRir,
    targetRpe: rx.targetRpe,
    restSeconds: rx.restSeconds,
    progressionRule: ex.progressionRule,
    formCue: ex.formCue,
    priorityOrder,
    mediaKey: ex.mediaKey,
  };
}

export function resolveDemoMediaForDatasetExercise(
  ex: AdaptedDatasetExercise
): ExerciseMediaMeta {
  const base = EXERCISE_MEDIA_MAP[ex.mediaKey];
  if (!base) {
    return {
      exerciseId: ex.id,
      sourceName: ex.name,
      imageUrl: '',
      videoUrl: '',
      targetMuscles: [ex.primary_muscle.toUpperCase(), ...ex.secondary_muscles.map((s) => s.toUpperCase())],
      instructions: [ex.formCue, ex.progressionRule],
      overview: `${ex.name} (${ex.equipment} · ${ex.movement_type}) targeting ${ex.primary_muscle}.`,
    };
  }

  return {
    ...base,
    exerciseId: ex.id,
    sourceName: base.sourceName,
    targetMuscles: [
      ex.primary_muscle.toUpperCase(),
      ...ex.secondary_muscles.map((s) => s.toUpperCase()),
    ],
    overview: `${ex.equipment} ${ex.movement_type}: ${ex.formCue} Reference clip: ${base.sourceName}.`,
  };
}
