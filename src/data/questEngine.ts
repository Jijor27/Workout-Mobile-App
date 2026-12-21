import {
  ActiveDungeon,
  ActiveDungeonExercise,
  DailyQuestState,
  DailyQuestTask,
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
  const { daysPerWeek, durationMin, environment, interest } = calibration;

  const envLabel = environment === 'home' ? 'home' : 'gym';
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
  let restSecondsDefault = 75;

  if (interest === 'hypertrophy') {
    if (daysPerWeek <= 3) {
      mevSetsPerWeek = durationMin >= 60 ? 12 : 10;
    } else if (daysPerWeek === 4) {
      mevSetsPerWeek = durationMin >= 60 ? 13 : 12;
    } else {
      mevSetsPerWeek = durationMin >= 60 ? 14 : 13;
    }
    rirRange = '1-2';
    rpeRange = '8-9';
    methodologyLabel = 'PROGRESSIVE OVERLOAD';
    restSecondsDefault = durationMin <= 30 ? 60 : 75;
  } else if (interest === 'strength') {
    mevSetsPerWeek = daysPerWeek >= 5 ? 12 : 10;
    rirRange = '2-3';
    rpeRange = '7.5-8.5';
    methodologyLabel = 'NEURAL OVERLOAD';
    restSecondsDefault = durationMin <= 30 ? 90 : 120;
  } else {
    mevSetsPerWeek = daysPerWeek >= 5 ? 12 : 10;
    rirRange = '2';
    rpeRange = '8';
    methodologyLabel = 'METABOLIC DENSITY';
    restSecondsDefault = 45;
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
  const subtext = `Minimum Effective Volume tailored to ${daysPerWeek} days/wk ${envLabel} ${interestLabel}.`;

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

interface BaseExerciseSpec {
  id: string;
  name: string;
  environment: TrainingEnvironment;
  equipmentLabel: string;
  primaryMuscles: MuscleGroup[];
  movementPattern: QuestExerciseTemplate['movementPattern'];
  baseSets: number;
  repRange: string;
  targetReps: number;
  restSeconds: number;
  progressionRule: string;
  formCue: string;
  priorityOrder: number;
}

const EXERCISE_BANK: BaseExerciseSpec[] = [
  // ================= HOME WORKOUT PRIORITY =================
  {
    id: 'home-pike-handstand-pushup',
    name: 'Handstand / Pike Push-Ups',
    environment: 'home',
    equipmentLabel: 'BODYWEIGHT',
    primaryMuscles: ['Shoulders', 'Chest', 'Arms'],
    movementPattern: 'push',
    baseSets: 4,
    repRange: '6-10',
    targetReps: 8,
    restSeconds: 90,
    progressionRule: 'Elevate feet higher on chair/wall once 10 clean reps hit @ RIR 1-2.',
    formCue: 'Stack hips over wrists, lower crown forward in a tripod, drive shoulders to lockout.',
    priorityOrder: 1,
  },
  {
    id: 'home-archer-deficit-pushup',
    name: 'Archer / Deficit Push-Ups',
    environment: 'home',
    equipmentLabel: 'BODYWEIGHT / BLOCKS',
    primaryMuscles: ['Chest', 'Shoulders', 'Arms'],
    movementPattern: 'push',
    baseSets: 4,
    repRange: '8-12',
    targetReps: 10,
    restSeconds: 75,
    progressionRule: 'Increase deficit depth or shift 10% more bodyweight to working arm each week.',
    formCue: 'Pause 1 second in deep chest stretch at bottom, flare elbows ~45°, press explosively.',
    priorityOrder: 2,
  },
  {
    id: 'home-pseudo-planche-pushup',
    name: 'Decline / Tempo Push-Ups',
    environment: 'home',
    equipmentLabel: 'BODYWEIGHT',
    primaryMuscles: ['Chest', 'Arms'],
    movementPattern: 'push',
    baseSets: 3,
    repRange: '12-16',
    targetReps: 14,
    restSeconds: 60,
    progressionRule: 'Use 3-1-1-0 eccentric tempo; add weighted backpack when hitting 16 reps.',
    formCue: 'Protract scapulae at top, keep glutes and ribs locked in a rigid hollow line.',
    priorityOrder: 3,
  },
  {
    id: 'home-pullup-doorway-row',
    name: 'Strict Pull-Ups / Doorway Rows',
    environment: 'home',
    equipmentLabel: 'PULL-UP BAR',
    primaryMuscles: ['Back', 'Arms'],
    movementPattern: 'pull',
    baseSets: 4,
    repRange: '6-12',
    targetReps: 9,
    restSeconds: 90,
    progressionRule: 'Add 1 rep per set weekly or pause 2s at chest-to-bar peak contraction.',
    formCue: 'Depress scapulae from dead hang before elbow flexion; pull elbows toward ribs.',
    priorityOrder: 1,
  },
  {
    id: 'home-inverted-towel-row',
    name: 'Inverted Table / Towel Rows',
    environment: 'home',
    equipmentLabel: 'TOWEL / BAR',
    primaryMuscles: ['Back', 'Shoulders'],
    movementPattern: 'pull',
    baseSets: 4,
    repRange: '10-15',
    targetReps: 12,
    restSeconds: 75,
    progressionRule: 'Walk feet further forward to flatten torso angle for greater mechanical tension.',
    formCue: 'Squeeze shoulder blades together for 1 full second at top; zero hip sag.',
    priorityOrder: 2,
  },
  {
    id: 'home-towel-band-curl',
    name: 'Towel / Resistance Band Curls',
    environment: 'home',
    equipmentLabel: 'BANDS / TOWEL',
    primaryMuscles: ['Arms'],
    movementPattern: 'arms',
    baseSets: 3,
    repRange: '12-18',
    targetReps: 15,
    restSeconds: 55,
    progressionRule: 'Choke lower on band or apply 5s isometric towel resistance on final rep.',
    formCue: 'Pin elbows against ribs, supinate wrists hard at peak, 3-second negative.',
    priorityOrder: 3,
  },
  {
    id: 'home-overhead-band-tricep',
    name: 'Band / Bodyweight Tricep Extensions',
    environment: 'home',
    equipmentLabel: 'BANDS / BW',
    primaryMuscles: ['Arms'],
    movementPattern: 'arms',
    baseSets: 3,
    repRange: '12-16',
    targetReps: 14,
    restSeconds: 55,
    progressionRule: 'Lower hand position on wall/elevated bar or increase band tension tier.',
    formCue: 'Keep upper arms stationary overhead or parallel; stretch long head fully.',
    priorityOrder: 4,
  },
  {
    id: 'home-band-lateral-raise',
    name: 'Band / Backpack Lateral Raises',
    environment: 'home',
    equipmentLabel: 'BANDS / DB',
    primaryMuscles: ['Shoulders'],
    movementPattern: 'push',
    baseSets: 3,
    repRange: '15-20',
    targetReps: 16,
    restSeconds: 50,
    progressionRule: 'Hold 1s peak at 90° abduction; progress to slower 3s lowering phase.',
    formCue: 'Raise along 30° scapular plane with soft elbows; avoid shrugging traps.',
    priorityOrder: 5,
  },
  {
    id: 'home-bulgarian-split-squat',
    name: 'Bulgarian Split Squats',
    environment: 'home',
    equipmentLabel: 'DUMBBELLS / BW',
    primaryMuscles: ['Quads', 'Hamstrings'],
    movementPattern: 'legs_quad',
    baseSets: 4,
    repRange: '8-12 / leg',
    targetReps: 10,
    restSeconds: 75,
    progressionRule: 'Use 3s eccentric + 1s pause in bottom stretch; add dumbbell or backpack load.',
    formCue: 'Slight forward torso lean, front shin vertical-to-forward, drive through mid-foot.',
    priorityOrder: 1,
  },
  {
    id: 'home-pistol-shrimp-squat',
    name: 'Pistol / Shrimp Squat Progressions',
    environment: 'home',
    equipmentLabel: 'BODYWEIGHT',
    primaryMuscles: ['Quads', 'Hamstrings'],
    movementPattern: 'legs_quad',
    baseSets: 3,
    repRange: '6-10 / leg',
    targetReps: 8,
    restSeconds: 75,
    progressionRule: 'Lower target box height by 2 inches each mesocycle until full unassisted depth.',
    formCue: 'Keep heel planted, knee tracking over second toe, stay tight in bottom hole.',
    priorityOrder: 2,
  },
  {
    id: 'home-nordic-hamstring-slider',
    name: 'Nordic / Towel Hamstring Curls',
    environment: 'home',
    equipmentLabel: 'TOWEL / ANCHOR',
    primaryMuscles: ['Hamstrings'],
    movementPattern: 'legs_hinge',
    baseSets: 4,
    repRange: '6-10',
    targetReps: 8,
    restSeconds: 75,
    progressionRule: 'Extend controlled eccentric lowering from 3s to 6s before catching with hands.',
    formCue: 'Lock hips fully extended (glutes squeezed) throughout descent.',
    priorityOrder: 1,
  },
  {
    id: 'home-single-leg-rdl',
    name: 'Single-Leg RDL (Band / DB)',
    environment: 'home',
    equipmentLabel: 'DUMBBELLS / BANDS',
    primaryMuscles: ['Hamstrings', 'Back', 'Core'],
    movementPattern: 'legs_hinge',
    baseSets: 3,
    repRange: '10-14 / leg',
    targetReps: 12,
    restSeconds: 60,
    progressionRule: 'Double-band under front foot or add load when balance & RIR 1-2 stabilize.',
    formCue: 'Square hips to floor, hinge backward with soft knee until deep hamstring stretch.',
    priorityOrder: 2,
  },
  {
    id: 'home-plyo-jump-squat',
    name: 'Plyometric Jump Squats',
    environment: 'home',
    equipmentLabel: 'PLYOMETRIC',
    primaryMuscles: ['Quads', 'Hamstrings'],
    movementPattern: 'plyo',
    baseSets: 3,
    repRange: '10-14',
    targetReps: 12,
    restSeconds: 60,
    progressionRule: 'Maximize vertical impulse height; transition to split-squat switches.',
    formCue: 'Quarter-squat load, triple-extend ankles/knees/hips, land silently on balls of feet.',
    priorityOrder: 3,
  },
  {
    id: 'home-plyo-pushup',
    name: 'Plyometric Clap / Depth Push-Ups',
    environment: 'home',
    equipmentLabel: 'PLYOMETRIC',
    primaryMuscles: ['Chest', 'Shoulders'],
    movementPattern: 'plyo',
    baseSets: 3,
    repRange: '8-12',
    targetReps: 10,
    restSeconds: 60,
    progressionRule: 'Increase explosive flight height while keeping zero lumbar hyperextension.',
    formCue: 'Rapid chest rebound off floor; absorb impact smoothly with bent elbows.',
    priorityOrder: 4,
  },
  {
    id: 'home-hanging-leg-raise',
    name: 'Hanging Leg Raises / Hollow Hold',
    environment: 'home',
    equipmentLabel: 'PULL-UP BAR / BW',
    primaryMuscles: ['Core'],
    movementPattern: 'core',
    baseSets: 3,
    repRange: '10-15',
    targetReps: 12,
    restSeconds: 50,
    progressionRule: 'Progress from tucked knees to straight toes-to-bar without kipping swing.',
    formCue: 'Curl pelvis posterior toward lower ribs; control eccentric lowering for 2 seconds.',
    priorityOrder: 2,
  },

  // ================= GYM OPTION =================
  {
    id: 'gym-incline-db-press',
    name: 'Incline Dumbbell Bench Press',
    environment: 'gym',
    equipmentLabel: 'DUMBBELLS / BENCH',
    primaryMuscles: ['Chest', 'Shoulders', 'Arms'],
    movementPattern: 'push',
    baseSets: 4,
    repRange: '8-12',
    targetReps: 10,
    restSeconds: 90,
    progressionRule: 'Add 2.5 kg per dumbbell once all sets reach 12 reps @ RIR 1-2.',
    formCue: '30° bench angle, deep stretch on clavicular chest, control 2s eccentric.',
    priorityOrder: 1,
  },
  {
    id: 'gym-overhead-press',
    name: 'Seated Barbell / Machine Shoulder Press',
    environment: 'gym',
    equipmentLabel: 'BARBELL / MACHINE',
    primaryMuscles: ['Shoulders', 'Arms'],
    movementPattern: 'push',
    baseSets: 3,
    repRange: '6-10',
    targetReps: 8,
    restSeconds: 90,
    progressionRule: 'Micro-load 2.5 kg increments on top set when hitting target rep cap.',
    formCue: 'Brace ribs down, press linearly over mid-foot/shoulder joint without back arch.',
    priorityOrder: 2,
  },
  {
    id: 'gym-cable-fly',
    name: 'Seated Cable Chest Fly',
    environment: 'gym',
    equipmentLabel: 'CABLE STACK',
    primaryMuscles: ['Chest'],
    movementPattern: 'push',
    baseSets: 3,
    repRange: '12-15',
    targetReps: 14,
    restSeconds: 60,
    progressionRule: 'Increase pin weight once 15 clean reps with 1s peak squeeze achieved.',
    formCue: 'Hug arc forward, keep sternum tall, let pecs lengthen under cable tension.',
    priorityOrder: 3,
  },
  {
    id: 'gym-lat-pulldown',
    name: 'Neutral-Grip Lat Pulldown',
    environment: 'gym',
    equipmentLabel: 'CABLE MACHINE',
    primaryMuscles: ['Back', 'Arms'],
    movementPattern: 'pull',
    baseSets: 4,
    repRange: '8-12',
    targetReps: 10,
    restSeconds: 80,
    progressionRule: 'Progress pin load when 12 strict chest-touching reps completed @ RIR 1-2.',
    formCue: 'Drive elbows down toward pockets; full overhead lat stretch every rep.',
    priorityOrder: 1,
  },
  {
    id: 'gym-chest-supported-row',
    name: 'Chest-Supported T-Bar / Machine Row',
    environment: 'gym',
    equipmentLabel: 'MACHINE',
    primaryMuscles: ['Back', 'Shoulders'],
    movementPattern: 'pull',
    baseSets: 4,
    repRange: '8-12',
    targetReps: 10,
    restSeconds: 80,
    progressionRule: 'Add 5 kg once 12 full-ROM scapular retractions hit cleanly.',
    formCue: 'Keep chest glued to pad; protract at bottom, squeeze mid-traps at top.',
    priorityOrder: 2,
  },
  {
    id: 'gym-incline-curl',
    name: 'Incline Dumbbell / Cable Curls',
    environment: 'gym',
    equipmentLabel: 'DUMBBELLS / CABLE',
    primaryMuscles: ['Arms'],
    movementPattern: 'arms',
    baseSets: 3,
    repRange: '10-14',
    targetReps: 12,
    restSeconds: 60,
    progressionRule: 'Double progression 10-14 reps before stepping dumbbell weight up.',
    formCue: 'Anchor elbows behind torso to load stretched bicep long head.',
    priorityOrder: 3,
  },
  {
    id: 'gym-rope-pushdown',
    name: 'Overhead Cable Tricep Extension',
    environment: 'gym',
    equipmentLabel: 'CABLE STACK',
    primaryMuscles: ['Arms'],
    movementPattern: 'arms',
    baseSets: 3,
    repRange: '12-15',
    targetReps: 13,
    restSeconds: 60,
    progressionRule: 'Step pin up when all 3 sets reach 15 full-stretch extensions.',
    formCue: 'Allow full elbow flexion behind head before extending smoothly.',
    priorityOrder: 4,
  },
  {
    id: 'gym-hack-squat',
    name: 'Hack Squat / Barbell Back Squat',
    environment: 'gym',
    equipmentLabel: 'RACK / MACHINE',
    primaryMuscles: ['Quads', 'Hamstrings'],
    movementPattern: 'legs_quad',
    baseSets: 4,
    repRange: '6-10',
    targetReps: 8,
    restSeconds: 110,
    progressionRule: 'Add 2.5–5 kg once top rep target achieved with RIR 1-2.',
    formCue: 'Control 3-second eccentric to full knee flexion, drive vertically out of hole.',
    priorityOrder: 1,
  },
  {
    id: 'gym-rdl',
    name: 'Barbell Romanian Deadlift',
    environment: 'gym',
    equipmentLabel: 'BARBELL',
    primaryMuscles: ['Hamstrings', 'Back'],
    movementPattern: 'legs_hinge',
    baseSets: 4,
    repRange: '6-10',
    targetReps: 8,
    restSeconds: 105,
    progressionRule: 'Add 5 kg once 10 crisp hinge reps achieved with zero lumbar rounding.',
    formCue: 'Push hips straight back while dragging bar along thighs.',
    priorityOrder: 1,
  },
  {
    id: 'gym-leg-curl',
    name: 'Seated Hamstring Leg Curl',
    environment: 'gym',
    equipmentLabel: 'MACHINE',
    primaryMuscles: ['Hamstrings'],
    movementPattern: 'legs_hinge',
    baseSets: 3,
    repRange: '10-14',
    targetReps: 12,
    restSeconds: 65,
    progressionRule: 'Increase stack pin once 14 full-contraction reps completed.',
    formCue: 'Lock lap pad tight, pause 1s at full knee flexion.',
    priorityOrder: 2,
  },
  {
    id: 'gym-bulgarian-db',
    name: 'Dumbbell Bulgarian Split Squats',
    environment: 'gym',
    equipmentLabel: 'DUMBBELLS',
    primaryMuscles: ['Quads', 'Hamstrings'],
    movementPattern: 'legs_quad',
    baseSets: 3,
    repRange: '8-12 / leg',
    targetReps: 10,
    restSeconds: 75,
    progressionRule: 'Add 2 kg per hand once 12 reps/leg reached @ RIR 1-2.',
    formCue: 'Hover rear knee 1 inch off floor; keep front foot rooted.',
    priorityOrder: 2,
  },
  {
    id: 'gym-cable-crunch',
    name: 'Weighted Hanging Leg Raise / Cable Crunch',
    environment: 'gym',
    equipmentLabel: 'CABLE / BAR',
    primaryMuscles: ['Core'],
    movementPattern: 'core',
    baseSets: 3,
    repRange: '12-16',
    targetReps: 14,
    restSeconds: 50,
    progressionRule: 'Add pin load once 16 controlled spinal flexions hit.',
    formCue: 'Flex thoracic spine downward toward pelvis; keep hips fixed.',
    priorityOrder: 2,
  },
];

function tuneExerciseForCalibration(
  spec: BaseExerciseSpec,
  calibration: PlayerCalibration,
  protocol: ScientificProtocol,
  setScaleDelta: number
): QuestExerciseTemplate {
  let sets = Math.max(2, Math.min(5, spec.baseSets + setScaleDelta));
  if (calibration.durationMin <= 30) {
    sets = Math.max(2, sets - 1);
  } else if (calibration.durationMin >= 90) {
    sets = Math.min(5, sets + 1);
  }

  let repRange = spec.repRange;
  let targetReps = spec.targetReps;
  let restSeconds = spec.restSeconds;

  if (calibration.interest === 'strength') {
    const low = Math.max(4, Math.round(spec.targetReps * 0.6));
    const high = Math.max(low + 2, Math.round(spec.targetReps * 0.8));
    repRange = `${low}-${high}`;
    targetReps = Math.round((low + high) / 2);
    restSeconds = Math.min(150, spec.restSeconds + 25);
  } else if (calibration.interest === 'fat_loss') {
    const low = Math.min(20, spec.targetReps + 2);
    const high = Math.min(24, spec.targetReps + 6);
    repRange = `${low}-${high}`;
    targetReps = Math.round((low + high) / 2);
    restSeconds = Math.max(35, spec.restSeconds - 20);
  }

  let name = spec.name;
  let equipmentLabel = spec.equipmentLabel;
  let progressionRule = spec.progressionRule;
  let formCue = spec.formCue;
  let mediaKey: string | undefined;

  if (spec.environment === 'home') {
    const hasPullupBar = calibration.homeGear.includes('pullup_bar');
    const hasDumbbells = calibration.homeGear.includes('dumbbells');
    const hasBands = calibration.homeGear.includes('bands');
    const noEquipment = !hasPullupBar && !hasDumbbells && !hasBands;

    if (spec.id === 'home-pullup-doorway-row' && !hasPullupBar) {
      name = 'Sliding Floor Pulldowns';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-floor-pulldown';
      formCue =
        'Lie prone, press palms lightly into floor/towel, pull torso forward by driving elbows back into lats.';
      progressionRule =
        'Pause 2 seconds at full lat contraction and slow eccentric slide to 3 seconds.';
    } else if (spec.id === 'home-inverted-towel-row' && !hasPullupBar && !hasBands) {
      name = 'Prone Superman Floor Rows';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-floor-superman-row';
      formCue =
        'Lift chest slightly off floor, retract shoulder blades hard, and pull elbows back toward ribs.';
      progressionRule =
        'Hold peak scapular squeeze for 2-3 seconds per rep until hitting top of rep range.';
    } else if (spec.id === 'home-towel-band-curl' && !hasBands && !hasDumbbells) {
      name = 'Bodyweight Leg-Resisted Bicep Curls';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-bw-leg-curl-bicep';
      formCue =
        'Hook hand under thigh and actively resist upward curl with leg weight while keeping elbow pinned.';
      progressionRule =
        'Increase downward leg resistance and slow eccentric lowering to 4 seconds.';
    } else if (spec.id === 'home-overhead-band-tricep' && !hasBands) {
      name = 'Floor Tricep Dips / Extensions';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-floor-tricep-dip';
      formCue =
        'Hands behind hips fingers forward, bend elbows straight back and lock out forcefully.';
      progressionRule =
        'Extend legs straight or elevate one leg off floor to increase tricep mechanical tension.';
    } else if (spec.id === 'home-band-lateral-raise' && !hasBands && !hasDumbbells) {
      name = 'Shoulder-Tap & Pike Raises';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-shoulder-tap-pushup';
      formCue =
        'Hold rigid plank/pike posture, shift weight smoothly without hip sway, tap opposite shoulder under control.';
      progressionRule =
        'Elevate hips higher toward pike angle or slow each shoulder-tap hold to 2 seconds.';
    } else if (spec.id === 'home-single-leg-rdl' && !hasBands && !hasDumbbells) {
      name = 'Bodyweight Single-Leg RDL';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-single-leg-rdl';
      formCue =
        'Square hips to floor, reach rear heel straight back with soft front knee until deep hamstring stretch.';
      progressionRule =
        'Add 3-second eccentric and 2-second stretched bottom pause before driving hips forward.';
    } else if (spec.id === 'home-bulgarian-split-squat' && !hasDumbbells) {
      if (noEquipment) {
        name = 'Bodyweight Split Squats';
        equipmentLabel = 'NO EQUIPMENT';
        mediaKey = 'home-bw-split-squat';
        formCue =
          'Staggered stance, drop back knee vertically toward floor, drive cleanly through front mid-foot.';
        progressionRule =
          'Use 3-second lowering + 1-second bottom pause; progress to rear-foot elevation when hitting top reps.';
      } else {
        equipmentLabel = 'BODYWEIGHT';
      }
    } else if (spec.id === 'home-nordic-hamstring-slider' && noEquipment) {
      name = 'Floor Sliding Hamstring Bridge Curls';
      equipmentLabel = 'NO EQUIPMENT';
      formCue =
        'Drive heels into floor in glute bridge, slide feet smoothly outward under eccentric control, curl back.';
      progressionRule =
        'Extend eccentric slide to 4-5 seconds or perform single-leg negatives.';
    } else if (spec.id === 'home-hanging-leg-raise' && !hasPullupBar) {
      name = 'Alternating Floor Leg Raises';
      equipmentLabel = 'NO EQUIPMENT';
      mediaKey = 'home-floor-leg-raise';
      formCue =
        'Press lower back flat into floor, lower straight legs slowly without lumbar arch.';
      progressionRule =
        'Lower legs closer to floor before switching and add 2-second hollow pause at bottom.';
    } else if (spec.id === 'home-archer-deficit-pushup' && noEquipment) {
      name = 'Wide / Archer Floor Push-Ups';
      equipmentLabel = 'NO EQUIPMENT';
      progressionRule =
        'Shift more bodyweight onto the working arm each week and pause 1 second at chest depth.';
    } else if (noEquipment) {
      equipmentLabel = 'NO EQUIPMENT';
    } else if (equipmentLabel.includes('DUMBBELLS') && !hasDumbbells) {
      equipmentLabel = hasBands ? 'BANDS / BW' : 'BODYWEIGHT';
    } else if (equipmentLabel.includes('BANDS') && !hasBands && !hasDumbbells) {
      equipmentLabel = 'BODYWEIGHT';
    }
  }

  return {
    id: spec.id,
    name,
    environment: spec.environment,
    equipmentLabel,
    primaryMuscles: spec.primaryMuscles,
    movementPattern: spec.movementPattern,
    sets,
    repRange,
    targetReps,
    targetRir: protocol.rirRange,
    targetRpe: protocol.rpeRange,
    restSeconds,
    progressionRule,
    formCue,
    priorityOrder: spec.priorityOrder,
    mediaKey,
  };
}

function getPool(env: TrainingEnvironment): Record<string, BaseExerciseSpec> {
  const map: Record<string, BaseExerciseSpec> = {};
  for (const ex of EXERCISE_BANK) {
    if (ex.environment === env) {
      map[ex.id] = ex;
    }
  }
  return map;
}

function computeDayVolume(exercises: QuestExerciseTemplate[]): Partial<Record<MuscleGroup, number>> {
  const vol: Partial<Record<MuscleGroup, number>> = {};
  for (const ex of exercises) {
    ex.primaryMuscles.forEach((muscle, idx) => {
      // Primary mover gets full set credit, synergists get 0.5 rounded cleanly for scientific MEV tracking
      const credit = idx === 0 ? ex.sets : Math.ceil(ex.sets * 0.5);
      vol[muscle] = (vol[muscle] ?? 0) + credit;
    });
  }
  return vol;
}

function buildPlanDays(
  calibration: PlayerCalibration,
  protocol: ScientificProtocol
): PlannedQuestDay[] {
  const { daysPerWeek, durationMin, environment, interest } = calibration;
  const pool = getPool(environment);
  const pick = (id: string): BaseExerciseSpec => pool[id] ?? EXERCISE_BANK.find((e) => e.id === id)!;

  const isHome = environment === 'home';
  const setDelta = durationMin >= 60 ? 0 : durationMin === 30 ? -1 : 0;

  const makeDay = (
    dayNumber: number,
    title: string,
    focusLabel: string,
    exerciseIds: string[]
  ): PlannedQuestDay => {
    const maxCount = durationMin <= 30 ? 4 : durationMin === 45 ? 4 : durationMin === 60 ? 5 : 6;
    const chosenIds = exerciseIds.slice(0, maxCount);
    const exercises = chosenIds.map((id) =>
      tuneExerciseForCalibration(pick(id), calibration, protocol, setDelta)
    );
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
    const dayConfigs = isHome
      ? [
          {
            title: 'Full-Body Gate Circuit A',
            focus: 'Push / Quads / Pull / Core',
            ids: [
              'home-archer-deficit-pushup',
              'home-bulgarian-split-squat',
              'home-pullup-doorway-row',
              'home-hanging-leg-raise',
              'home-towel-band-curl',
            ],
          },
          {
            title: 'Full-Body Gate Circuit B',
            focus: 'Shoulders / Posterior / Rows / Plyo',
            ids: [
              'home-pike-handstand-pushup',
              'home-nordic-hamstring-slider',
              'home-inverted-towel-row',
              'home-plyo-jump-squat',
              'home-overhead-band-tricep',
            ],
          },
          {
            title: 'Full-Body Gate Circuit C',
            focus: 'Unilateral Legs / Tempo Push / Arms',
            ids: [
              'home-pistol-shrimp-squat',
              'home-pseudo-planche-pushup',
              'home-pullup-doorway-row',
              'home-single-leg-rdl',
              'home-band-lateral-raise',
            ],
          },
        ]
      : [
          {
            title: 'Full-Body Iron Gate A',
            focus: 'Compound Press / Squat / Pulldown',
            ids: [
              'gym-incline-db-press',
              'gym-hack-squat',
              'gym-lat-pulldown',
              'gym-leg-curl',
              'gym-cable-crunch',
            ],
          },
          {
            title: 'Full-Body Iron Gate B',
            focus: 'OHP / Hinge / Row / Arms',
            ids: [
              'gym-overhead-press',
              'gym-rdl',
              'gym-chest-supported-row',
              'gym-bulgarian-db',
              'gym-incline-curl',
            ],
          },
          {
            title: 'Full-Body Iron Gate C',
            focus: 'Hypertrophy Density Synthesis',
            ids: [
              'gym-cable-fly',
              'gym-bulgarian-db',
              'gym-lat-pulldown',
              'gym-rope-pushdown',
              'gym-cable-crunch',
            ],
          },
        ];

    return dayConfigs
      .slice(0, daysPerWeek)
      .map((cfg, idx) => makeDay(idx + 1, cfg.title, cfg.focus, cfg.ids));
  }

  // 4 DAYS: Upper/Lower "Gate" Split (Exact specification)
  if (daysPerWeek === 4) {
    if (isHome) {
      return [
        makeDay(1, 'Upper Push-Dominant', 'Chest / Delts / Triceps', [
          'home-pike-handstand-pushup',
          'home-archer-deficit-pushup',
          interest === 'fat_loss' ? 'home-plyo-pushup' : 'home-pseudo-planche-pushup',
          'home-overhead-band-tricep',
          'home-band-lateral-raise',
        ]),
        makeDay(2, 'Lower / Core', 'Quads / Hamstrings / Plyo / Core', [
          'home-bulgarian-split-squat',
          'home-nordic-hamstring-slider',
          'home-plyo-jump-squat',
          'home-hanging-leg-raise',
          'home-single-leg-rdl',
        ]),
        makeDay(3, 'Upper Pull-Dominant', 'Lats / Upper Back / Biceps', [
          'home-pullup-doorway-row',
          'home-inverted-towel-row',
          'home-towel-band-curl',
          'home-band-lateral-raise',
          'home-archer-deficit-pushup',
        ]),
        makeDay(4, 'Unilateral Lower Body', 'Single-Leg Strength & Posterior Chain', [
          'home-pistol-shrimp-squat',
          'home-single-leg-rdl',
          'home-bulgarian-split-squat',
          'home-hanging-leg-raise',
          'home-plyo-jump-squat',
        ]),
      ];
    }

    return [
      makeDay(1, 'Upper Push-Dominant', 'Chest / Shoulders / Triceps', [
        'gym-incline-db-press',
        'gym-overhead-press',
        'gym-cable-fly',
        'gym-rope-pushdown',
        'gym-chest-supported-row',
      ]),
      makeDay(2, 'Lower / Core', 'Quads / Posterior / Core', [
        'gym-hack-squat',
        'gym-rdl',
        'gym-leg-curl',
        'gym-cable-crunch',
        'gym-bulgarian-db',
      ]),
      makeDay(3, 'Upper Pull-Dominant', 'Lats / Mid-Back / Biceps', [
        'gym-lat-pulldown',
        'gym-chest-supported-row',
        'gym-incline-curl',
        'gym-incline-db-press',
        'gym-overhead-press',
      ]),
      makeDay(4, 'Unilateral Lower Body', 'Single-Leg Drive & Hamstrings', [
        'gym-bulgarian-db',
        'gym-leg-curl',
        'gym-hack-squat',
        'gym-cable-crunch',
        'gym-rdl',
      ]),
    ];
  }

  // 5-6 DAYS: Push / Pull / Legs "Gate" Split
  const pplHome = [
    makeDay(1, 'Push Gate — Anterior Armor', 'Chest / Front-Side Delts / Triceps', [
      'home-pike-handstand-pushup',
      'home-archer-deficit-pushup',
      'home-overhead-band-tricep',
      'home-band-lateral-raise',
      'home-plyo-pushup',
    ]),
    makeDay(2, 'Pull Gate — Shadow Wings', 'Lats / Rhomboids / Biceps', [
      'home-pullup-doorway-row',
      'home-inverted-towel-row',
      'home-towel-band-curl',
      'home-band-lateral-raise',
      'home-hanging-leg-raise',
    ]),
    makeDay(3, 'Legs Gate — Monarch Foundation', 'Quads / Hamstrings / Plyometrics', [
      'home-bulgarian-split-squat',
      'home-nordic-hamstring-slider',
      'home-plyo-jump-squat',
      'home-hanging-leg-raise',
      'home-single-leg-rdl',
    ]),
    makeDay(4, 'Push Gate II — Density & Tempo', 'Deficit Press / Delts / Arms', [
      'home-archer-deficit-pushup',
      'home-pseudo-planche-pushup',
      'home-pike-handstand-pushup',
      'home-overhead-band-tricep',
      'home-plyo-pushup',
    ]),
    makeDay(5, 'Pull Gate II — Width & Peak', 'Pull-Ups / Towel Rows / Curls', [
      'home-pullup-doorway-row',
      'home-inverted-towel-row',
      'home-towel-band-curl',
      'home-hanging-leg-raise',
      'home-band-lateral-raise',
    ]),
    makeDay(6, 'Legs Gate II — Unilateral Surge', 'Pistols / Single-Leg RDL / Jumps', [
      'home-pistol-shrimp-squat',
      'home-single-leg-rdl',
      'home-bulgarian-split-squat',
      'home-plyo-jump-squat',
      'home-nordic-hamstring-slider',
    ]),
  ];

  const pplGym = [
    makeDay(1, 'Push Gate — Heavy Pressing', 'Chest / Delts / Triceps', [
      'gym-incline-db-press',
      'gym-overhead-press',
      'gym-cable-fly',
      'gym-rope-pushdown',
    ]),
    makeDay(2, 'Pull Gate — Posterior Thickness', 'Lats / Upper Back / Biceps', [
      'gym-lat-pulldown',
      'gym-chest-supported-row',
      'gym-incline-curl',
      'gym-cable-crunch',
    ]),
    makeDay(3, 'Legs Gate — Quad & Hinge Power', 'Quads / Hamstrings / Core', [
      'gym-hack-squat',
      'gym-rdl',
      'gym-leg-curl',
      'gym-cable-crunch',
    ]),
    makeDay(4, 'Push Gate II — Hypertrophy Pump', 'Upper Chest / Delts / Triceps', [
      'gym-cable-fly',
      'gym-incline-db-press',
      'gym-overhead-press',
      'gym-rope-pushdown',
    ]),
    makeDay(5, 'Pull Gate II — Isolation & Grip', 'Lats / Mid-Back / Arms', [
      'gym-chest-supported-row',
      'gym-lat-pulldown',
      'gym-incline-curl',
      'gym-cable-crunch',
    ]),
    makeDay(6, 'Legs Gate II — Unilateral Finish', 'Split Squats / Hamstrings', [
      'gym-bulgarian-db',
      'gym-leg-curl',
      'gym-hack-squat',
      'gym-rdl',
    ]),
  ];

  return (isHome ? pplHome : pplGym).slice(0, daysPerWeek);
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
      ex.environment === 'gym' || ex.equipmentLabel.includes('DUMBBELLS');
    const suggestedLoad = isWeighted
      ? Math.max(8, Math.round((weightKg * 0.24) / 2) * 2)
      : 0;
    const loadLabel = isWeighted ? `${suggestedLoad} KG` : 'BW';

    return {
      id: ex.id,
      name: ex.name,
      equipmentLabel: ex.equipmentLabel,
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
    {
      id: 'sleep',
      label: 'Deep Recovery Sleep',
      category: 'recovery',
      unit: 'hrs',
      current: 0,
      target: 8,
      step: 8,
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
