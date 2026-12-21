export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type ThemeId = 'monarch' | 'dancer' | 'cyan' | 'crimson';

export type ScreenId =
  | 'splash'
  | 'auth'
  | 'onboarding_1'
  | 'onboarding_2'
  | 'calibration_reveal'
  | 'paywall'
  | 'status'
  | 'quests'
  | 'dungeon'
  | 'quest_cleared'
  | 'lab'
  | 'hunter';

export type TabScreenId = 'status' | 'quests' | 'dungeon' | 'lab' | 'hunter';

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

export type RecoveryLevel = 'ready' | 'stimulated' | 'fatigued';

export interface MuscleRecoveryEntry {
  level: RecoveryLevel;
  setsLast7Days: number;
  lastTrainedAt: string | null;
}

export interface PersonalRecordEntry {
  exerciseId: string;
  exerciseName: string;
  bestReps: number;
  bestLoadKg: number;
  achievedAt: string;
}

export interface SubscriptionState {
  isPro: boolean;
  plan: 'free' | 'monthly' | 'annual';
  trialStartedAt: string | null;
}

export interface HunterAuth {
  authenticated: boolean;
  onboardingCompleted: boolean;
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

export type DatasetEquipment = 'Bodyweight' | 'Dumbbell' | 'Barbell' | 'Cable' | 'Machine';
export type DatasetMovementType = 'Compound' | 'Isolation';
export type DatasetMuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Quads'
  | 'Glutes'
  | 'Hamstrings'
  | 'Calves'
  | 'Biceps'
  | 'Triceps'
  | 'Core';

export interface QuestExerciseTemplate {
  id: string;
  name: string;
  environment: TrainingEnvironment;
  equipmentLabel: string;
  isHomeCompatible?: boolean;
  datasetEquipment?: DatasetEquipment;
  movementType?: DatasetMovementType;
  primaryMuscleLabel?: DatasetMuscleGroup;
  secondaryMuscles?: string[];
  isSecondaryFallback?: boolean;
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
  isHomeCompatible?: boolean;
  datasetEquipment?: DatasetEquipment;
  movementType?: DatasetMovementType;
  primaryMuscleLabel?: DatasetMuscleGroup;
  secondaryMuscles?: string[];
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
  id: 'pushups' | 'squats' | 'situps' | 'hydration';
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

export interface MacroCheckIn {
  dateKey: string;
  proteinLoggedGrams: number;
  caloriesLogged: number;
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
  newPrCount?: number;
}

export interface SystemAriseState {
  auth: HunterAuth;
  subscription: SubscriptionState;
  calibration: PlayerCalibration;
  questPlan: GeneratedQuestPlan | null;
  activeDungeon: ActiveDungeon | null;
  hunter: HunterProfile;
  dailyQuest: DailyQuestState;
  macroCheckIn: MacroCheckIn;
  muscleRecovery: Record<MuscleGroup, MuscleRecoveryEntry>;
  personalRecords: Record<string, PersonalRecordEntry>;
  history: DungeonHistoryEntry[];
  activeScreen: ScreenId;
}
