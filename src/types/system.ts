export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type ThemeId = 'monarch' | 'dancer' | 'cyan' | 'crimson';

export type ScreenId = 'auth' | 'calibration' | 'quest' | 'dungeon' | 'status' | 'settings';

export type WeightUnit = 'KG' | 'LBS';
export type HeightUnit = 'CM' | 'IN';
export type TrainingDaysPerWeek = 2 | 3 | 4 | 5 | 6;
export type SessionDurationMin = 30 | 45 | 60 | 90;
export type TrainingEnvironment = 'home' | 'gym';
export type TrainingInterest = 'hypertrophy' | 'strength' | 'fat_loss';
export type HomeEquipmentTag = 'bodyweight' | 'pullup_bar' | 'dumbbells' | 'bands';

export type RadarStatKey = 'STR' | 'HYP' | 'CON' | 'REC';

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Quads'
  | 'Hamstrings'
  | 'Arms'
  | 'Core';

export interface HunterAuth {
  authenticated: boolean;
  codename: string;
  email: string;
  awakeningRank: HunterRank;
  awakenedAt: string | null;
  bio?: string;
}

export interface PlayerCalibration {
  weightKg: number;
  weightUnit: WeightUnit;
  heightCm: number;
  heightUnit: HeightUnit;
  daysPerWeek: TrainingDaysPerWeek;
  durationMin: SessionDurationMin;
  environment: TrainingEnvironment;
  homeGear: HomeEquipmentTag[];
  interest: TrainingInterest;
  calibratedAt: string | null;
}

export interface ScientificProtocol {
  mevSetsPerWeek: number;
  rirRange: string;
  rpeRange: string;
  methodologyLabel: string;
  summaryLine: string;
  subtext: string;
  splitTitle: string;
  splitSubtitle: string;
  restSecondsDefault: number;
}

export interface RadarStats {
  STR: number; // Strength
  HYP: number; // Hypertrophy
  CON: number; // Consistency
  REC: number; // Recovery
}

export interface HunterProfile {
  level: number;
  rank: HunterRank;
  title: string;
  xp: number;
  xpToNext: number;
  radarStats: RadarStats;
  streakDays: number;
  dungeonsCleared: number;
  totalSetsCompleted: number;
  totalVolumeScore: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  theme: ThemeId;
}

export interface QuestExerciseTemplate {
  id: string;
  name: string;
  environment: TrainingEnvironment;
  equipmentLabel: string;
  primaryMuscles: MuscleGroup[];
  movementPattern: 'push' | 'pull' | 'legs_quad' | 'legs_hinge' | 'arms' | 'core' | 'plyo';
  sets: number;
  repRange: string;
  targetReps: number;
  targetRir: string;
  targetRpe: string;
  restSeconds: number;
  progressionRule: string;
  formCue: string;
  priorityOrder: number;
  mediaKey?: string;
}

export interface PlannedQuestDay {
  dayNumber: number;
  dayCode: string;
  title: string;
  focusLabel: string;
  estimatedMinutes: number;
  totalSets: number;
  exercises: QuestExerciseTemplate[];
  muscleVolume: Partial<Record<MuscleGroup, number>>;
}

export interface GeneratedQuestPlan {
  id: string;
  generatedAt: string;
  calibrationSnapshot: PlayerCalibration;
  protocol: ScientificProtocol;
  splitName: string;
  days: PlannedQuestDay[];
  weeklyMuscleVolume: Record<MuscleGroup, number>;
}

export interface ActiveSetLog {
  setNumber: number;
  targetReps: number;
  completedReps: number;
  loadLabel: string;
  loadKg: number;
  targetRir: string;
  completed: boolean;
}

export interface ActiveDungeonExercise {
  id: string;
  name: string;
  equipmentLabel: string;
  primaryMuscles: MuscleGroup[];
  repRange: string;
  targetRir: string;
  targetRpe: string;
  restSeconds: number;
  progressionRule: string;
  formCue: string;
  sets: ActiveSetLog[];
  mediaKey?: string;
  customMedia?: {
    exerciseId: string;
    sourceName: string;
    imageUrl: string;
    videoUrl: string;
    targetMuscles: string[];
    instructions: string[];
    overview: string;
  };
}

export interface ActiveDungeon {
  id: string;
  dayNumber: number;
  headerTitle: string;
  questTitle: string;
  rank: HunterRank;
  environment: TrainingEnvironment;
  interest: TrainingInterest;
  startedAt: string;
  bossName: string;
  bossTitle: string;
  exercises: ActiveDungeonExercise[];
  xpReward: number;
}

export interface DailyQuestTask {
  id: 'pushups' | 'squats' | 'situps' | 'hydration' | 'sleep';
  label: string;
  category: 'conditioning' | 'recovery';
  unit: string;
  current: number;
  target: number;
  step: number;
  statBoost: RadarStatKey;
}

export interface DailyQuestState {
  dateKey: string;
  tasks: DailyQuestTask[];
  completed: boolean;
  rewardClaimed: boolean;
  penaltyZoneActive: boolean;
}

export interface DungeonHistoryEntry {
  id: string;
  completedAt: string;
  title: string;
  rank: HunterRank;
  environment: TrainingEnvironment;
  interest: TrainingInterest;
  setsCompleted: number;
  totalSets: number;
  xpEarned: number;
  completionRate: number;
}

export interface SystemAriseState {
  auth: HunterAuth;
  calibration: PlayerCalibration;
  questPlan: GeneratedQuestPlan | null;
  activeDungeon: ActiveDungeon | null;
  hunter: HunterProfile;
  dailyQuest: DailyQuestState;
  history: DungeonHistoryEntry[];
  activeScreen: ScreenId;
}
