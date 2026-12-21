import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  computeScientificProtocol,
  createActiveDungeonFromDay,
  createBaselineRadarStats,
  createDungeonExerciseFromDataset,
  createInitialDailyQuest,
  generateQuestPlan,
  getRankForLevel,
  getStartingLevelForRank,
  getTodayDateKey,
  getXpForNextLevel,
  RANK_META,
} from '../data/questEngine';
import {
  AdaptedDatasetExercise,
  filterPoolByMode,
  getHomeFilterMode,
} from '../data/exerciseDatasetAdapter';
import {
  applyDungeonToRecovery,
  createInitialMuscleRecovery,
  refreshMuscleRecoveryByTime,
} from '../data/fitnessMetrics';
import { ExerciseMediaMeta } from '../data/exerciseMedia';
import { applyHudTheme, isThemeUnlocked } from '../data/themes';
import {
  ActiveDungeon,
  DailyQuestTask,
  DungeonHistoryEntry,
  HunterRank,
  PersonalRecordEntry,
  PlayerCalibration,
  RadarStatKey,
  ScientificProtocol,
  ScreenId,
  SystemAriseState,
  ThemeId,
} from '../types/system';
import { feedbackEngine } from '../utils/feedback';

const STORAGE_KEY = 'system_arise_state_v1';

export interface DungeonRewardSummary {
  dungeonTitle: string;
  questTitle: string;
  xpEarned: number;
  setsCompleted: number;
  totalSets: number;
  completionRate: number;
  previousRank: HunterRank;
  newRank: HunterRank;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  rankedUp: boolean;
  newPrCount: number;
  prHighlights: string[];
  statGains: Record<RadarStatKey, number>;
}

function createDefaultCalibration(): PlayerCalibration {
  return {
    weightKg: 74.5,
    weightUnit: 'KG',
    heightCm: 178,
    heightUnit: 'CM',
    daysPerWeek: 4,
    durationMin: 45,
    environment: 'home',
    homeGear: ['bodyweight', 'pullup_bar', 'dumbbells'],
    interest: 'hypertrophy',
    calibratedAt: null,
  };
}

function createInitialState(): SystemAriseState {
  const defaultCalibration = createDefaultCalibration();
  const initialPlan = generateQuestPlan(defaultCalibration);
  const startLevel = 1;
  const startRank = getRankForLevel(startLevel);
  const today = getTodayDateKey();

  return {
    auth: {
      authenticated: false,
      onboardingCompleted: false,
      codename: 'PLAYER-01',
      email: '',
      awakeningRank: 'E',
      awakenedAt: null,
    },
    subscription: {
      isPro: false,
      plan: 'free',
      trialStartedAt: null,
    },
    calibration: defaultCalibration,
    questPlan: initialPlan,
    activeDungeon: null,
    hunter: {
      level: startLevel,
      rank: startRank,
      title: RANK_META[startRank].title,
      xp: 35,
      xpToNext: getXpForNextLevel(startLevel),
      radarStats: createBaselineRadarStats(startRank),
      streakDays: 1,
      dungeonsCleared: 0,
      totalSetsCompleted: 0,
      totalVolumeScore: 0,
      soundEnabled: true,
      hapticsEnabled: true,
      theme: 'cyan',
    },
    dailyQuest: createInitialDailyQuest(today),
    macroCheckIn: {
      dateKey: today,
      proteinLoggedGrams: 0,
      caloriesLogged: 0,
    },
    muscleRecovery: createInitialMuscleRecovery(),
    personalRecords: {},
    history: [],
    activeScreen: 'splash',
  };
}

function migrateDailyTasks(rawTasks: DailyQuestTask[] | undefined, today: string): DailyQuestTask[] {
  const base = createInitialDailyQuest(today).tasks;
  if (!Array.isArray(rawTasks)) return base;
  return base.map((template) => {
    const match = rawTasks.find((t) => t.id === template.id);
    if (!match) return template;
    return {
      ...template,
      current: Math.min(template.target, Math.max(0, Number(match.current) || 0)),
    };
  });
}

function isQuestPlanValidForCalibration(
  plan: SystemAriseState['questPlan'],
  calibration: PlayerCalibration
): boolean {
  if (!plan || !Array.isArray(plan.days) || plan.days.length === 0) return false;
  if (plan.days.length !== calibration.daysPerWeek) return false;
  if (
    plan.calibrationSnapshot?.environment !== calibration.environment ||
    plan.calibrationSnapshot?.interest !== calibration.interest ||
    plan.calibrationSnapshot?.durationMin !== calibration.durationMin
  ) {
    return false;
  }

  const prevMode = plan.calibrationSnapshot
    ? getHomeFilterMode(plan.calibrationSnapshot)
    : 'gym_all';
  const curMode = getHomeFilterMode(calibration);
  if (prevMode !== curMode) return false;

  const allowedIds = new Set(filterPoolByMode(curMode).map((e) => e.id));
  for (const day of plan.days) {
    if (!day.exercises.length) return false;
    for (const ex of day.exercises) {
      if (!ex.datasetEquipment || !allowedIds.has(ex.id)) {
        return false;
      }
    }
  }
  return true;
}

function isActiveDungeonValidForCalibration(
  dungeon: ActiveDungeon | null,
  calibration: PlayerCalibration
): boolean {
  if (!dungeon) return true;
  const curMode = getHomeFilterMode(calibration);
  if (curMode === 'gym_all') return true;
  const allowedIds = new Set(filterPoolByMode(curMode).map((e) => e.id));
  return dungeon.exercises.every((ex) => allowedIds.has(ex.id));
}

function loadPersistedState(): SystemAriseState {
  if (typeof window === 'undefined') return createInitialState();
  const defaults = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SystemAriseState>;
    if (!parsed || !parsed.calibration || !parsed.hunter || !parsed.dailyQuest) {
      return defaults;
    }

    const today = getTodayDateKey();
    const safeTheme: ThemeId = parsed.hunter.theme ?? 'cyan';
    const isLegacyCompleted = Boolean(
      parsed.auth?.authenticated &&
        (parsed.auth?.onboardingCompleted || parsed.calibration?.calibratedAt)
    );

    const isNewDay = parsed.dailyQuest.dateKey !== today;
    const missedYesterday = isNewDay && !parsed.dailyQuest.completed;
    const freshDaily = isNewDay
      ? {
          ...createInitialDailyQuest(today),
          penaltyZoneActive: missedYesterday,
        }
      : {
          ...parsed.dailyQuest,
          tasks: migrateDailyTasks(parsed.dailyQuest.tasks, today),
        };

    const safeMacro =
      parsed.macroCheckIn && parsed.macroCheckIn.dateKey === today
        ? parsed.macroCheckIn
        : { dateKey: today, proteinLoggedGrams: 0, caloriesLogged: 0 };

    const safeRecovery = refreshMuscleRecoveryByTime(
      parsed.muscleRecovery ?? defaults.muscleRecovery
    );

    const parsedCalibration = parsed.calibration ?? defaults.calibration;
    const upgradedPlan = isQuestPlanValidForCalibration(
      parsed.questPlan ?? null,
      parsedCalibration
    )
      ? (parsed.questPlan as SystemAriseState['questPlan'])
      : generateQuestPlan(parsedCalibration);

    const validDungeon = isActiveDungeonValidForCalibration(
      parsed.activeDungeon ?? null,
      parsedCalibration
    )
      ? (parsed.activeDungeon ?? null)
      : null;

    return {
      ...defaults,
      ...parsed,
      activeDungeon: validDungeon,
      questPlan: upgradedPlan,
      auth: {
        ...defaults.auth,
        ...parsed.auth,
        onboardingCompleted: parsed.auth?.onboardingCompleted ?? isLegacyCompleted,
      },
      subscription: {
        ...defaults.subscription,
        ...parsed.subscription,
      },
      hunter: {
        ...defaults.hunter,
        ...parsed.hunter,
        theme: safeTheme,
        streakDays: missedYesterday ? 0 : parsed.hunter.streakDays,
      },
      dailyQuest: freshDaily,
      macroCheckIn: safeMacro,
      muscleRecovery: safeRecovery,
      personalRecords: parsed.personalRecords ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      // Always start cold launch on SplashScreen for clean commercial flow
      activeScreen: 'splash',
    };
  } catch {
    return defaults;
  }
}

interface SystemContextValue {
  state: SystemAriseState;
  protocol: ScientificProtocol;
  lastRewardSummary: DungeonRewardSummary | null;
  clearRewardSummary: () => void;
  setActiveScreen: (screen: ScreenId) => void;
  finishSplash: () => void;
  awakenHunter: (payload: {
    codenameOrEmail: string;
    awakeningRank: HunterRank;
  }) => void;
  instantGuestAwakening: () => void;
  lockToAuthScreen: () => void;
  updateCalibration: (patch: Partial<PlayerCalibration>) => void;
  completeOnboardingStep1: () => void;
  completeOnboardingStep2: () => void;
  continueFromReveal: () => void;
  activateMonarchPass: (plan: 'monthly' | 'annual') => void;
  continueFreeRank: () => void;
  openPaywall: () => void;
  openCalibrationFlow: () => void;
  startDungeonDay: (dayNumber: number) => void;
  toggleDungeonSet: (exerciseId: string, setNumber: number) => {
    completed: boolean;
    restSeconds: number;
  };
  updateDungeonSetValues: (
    exerciseId: string,
    setNumber: number,
    patch: { completedReps?: number; loadKg?: number }
  ) => void;
  finishDungeon: () => DungeonRewardSummary | null;
  retreatDungeon: () => void;
  addExerciseToActiveDungeon: (meta: ExerciseMediaMeta) => void;
  addDatasetExerciseToDungeon: (exercise: AdaptedDatasetExercise) => void;
  swapDungeonExercise: (
    targetExerciseId: string,
    replacement: AdaptedDatasetExercise
  ) => void;
  incrementDailyTask: (taskId: DailyQuestTask['id'], overrideValue?: number) => void;
  claimDailyQuestReward: () => void;
  togglePenaltyZonePreview: () => void;
  logMacroIntake: (delta: { proteinGrams?: number; calories?: number }) => void;
  resetMacroCheckIn: () => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
  setTheme: (theme: ThemeId) => boolean;
  updateProfile: (patch: {
    codename?: string;
    email?: string;
    bio?: string;
    rank?: HunterRank;
  }) => void;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => { ok: true } | { ok: false; error: string };
  generateTextReport: () => string;
  resetSystemState: () => void;
}

const SystemContext = createContext<SystemContextValue | null>(null);

export function SystemProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SystemAriseState>(() => loadPersistedState());
  const stateRef = useRef<SystemAriseState>(state);
  stateRef.current = state;
  const [lastRewardSummary, setLastRewardSummary] = useState<DungeonRewardSummary | null>(null);

  const protocol = useMemo(
    () => computeScientificProtocol(state.calibration),
    [state.calibration]
  );

  useEffect(() => {
    applyHudTheme(state.hunter.theme ?? 'cyan');
    feedbackEngine.configure(state.hunter.soundEnabled, state.hunter.hapticsEnabled);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const setActiveScreen = useCallback((screen: ScreenId) => {
    feedbackEngine.playClick();
    setState((prev) => ({ ...prev, activeScreen: screen }));
  }, []);

  const finishSplash = useCallback(() => {
    setState((prev) => {
      if (prev.activeScreen !== 'splash') return prev;
      if (!prev.auth.authenticated) {
        return { ...prev, activeScreen: 'auth' };
      }
      if (!prev.auth.onboardingCompleted) {
        return { ...prev, activeScreen: 'onboarding_1' };
      }
      return { ...prev, activeScreen: 'status' };
    });
  }, []);

  const awakenHunter = useCallback(
    (payload: { codenameOrEmail: string; awakeningRank: HunterRank }) => {
      const raw = payload.codenameOrEmail.trim();
      const isEmail = raw.includes('@');
      const codename = (isEmail ? raw.split('@')[0] : raw || 'JINWOO')
        .toUpperCase()
        .slice(0, 18);

      setState((prev) => {
        const isFirstAwakening = !prev.auth.awakenedAt;
        const startLevel = isFirstAwakening
          ? getStartingLevelForRank(payload.awakeningRank)
          : Math.max(prev.hunter.level, getStartingLevelForRank(payload.awakeningRank));
        const derivedRank = getRankForLevel(startLevel);
        const alreadyOnboarded = Boolean(
          prev.auth.onboardingCompleted && prev.calibration.calibratedAt
        );

        return {
          ...prev,
          auth: {
            ...prev.auth,
            authenticated: true,
            codename,
            email: isEmail ? raw : prev.auth.email,
            awakeningRank: payload.awakeningRank,
            awakenedAt: prev.auth.awakenedAt ?? new Date().toISOString(),
          },
          hunter: {
            ...prev.hunter,
            level: startLevel,
            rank: derivedRank,
            title: RANK_META[derivedRank].title,
            xpToNext: getXpForNextLevel(startLevel),
            radarStats: isFirstAwakening
              ? createBaselineRadarStats(derivedRank)
              : prev.hunter.radarStats,
          },
          activeScreen: alreadyOnboarded ? 'status' : 'onboarding_1',
        };
      });
    },
    []
  );

  const instantGuestAwakening = useCallback(() => {
    feedbackEngine.playSystemVerify();
    setState((prev) => {
      const alreadyOnboarded = Boolean(
        prev.auth.onboardingCompleted && prev.calibration.calibratedAt
      );
      return {
        ...prev,
        auth: {
          ...prev.auth,
          authenticated: true,
          codename:
            prev.auth.codename && prev.auth.codename !== 'PLAYER-01'
              ? prev.auth.codename
              : 'SHADOW-GUEST',
          awakenedAt: prev.auth.awakenedAt ?? new Date().toISOString(),
        },
        activeScreen: alreadyOnboarded ? 'status' : 'onboarding_1',
      };
    });
  }, []);

  const lockToAuthScreen = useCallback(() => {
    feedbackEngine.playClick();
    setState((prev) => ({ ...prev, activeScreen: 'auth' }));
  }, []);

  const updateCalibration = useCallback((patch: Partial<PlayerCalibration>) => {
    setState((prev) => {
      const nextCal: PlayerCalibration = {
        ...prev.calibration,
        ...patch,
      };
      const equipmentOrSplitChanged =
        patch.daysPerWeek !== undefined ||
        patch.durationMin !== undefined ||
        patch.environment !== undefined ||
        patch.homeGear !== undefined ||
        patch.interest !== undefined;

      const nextPlan = equipmentOrSplitChanged
        ? generateQuestPlan(nextCal)
        : prev.questPlan;

      const nextDungeon =
        equipmentOrSplitChanged &&
        !isActiveDungeonValidForCalibration(prev.activeDungeon, nextCal)
          ? null
          : prev.activeDungeon;

      const nextState: SystemAriseState = {
        ...prev,
        calibration: nextCal,
        questPlan: nextPlan,
        activeDungeon: nextDungeon,
      };

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore storage quota issues
      }

      return nextState;
    });
  }, []);

  const completeOnboardingStep1 = useCallback(() => {
    feedbackEngine.playSelect();
    setState((prev) => ({
      ...prev,
      activeScreen: 'onboarding_2',
    }));
  }, []);

  const completeOnboardingStep2 = useCallback(() => {
    feedbackEngine.playSystemVerify();
    setState((prev) => {
      const calibrated: PlayerCalibration = {
        ...prev.calibration,
        calibratedAt: new Date().toISOString(),
      };
      const plan = generateQuestPlan(calibrated);
      return {
        ...prev,
        calibration: calibrated,
        questPlan: plan,
        activeScreen: 'calibration_reveal',
      };
    });
  }, []);

  const continueFromReveal = useCallback(() => {
    feedbackEngine.playSelect();
    setState((prev) => {
      if (prev.auth.onboardingCompleted) {
        return { ...prev, activeScreen: 'status' };
      }
      return { ...prev, activeScreen: 'paywall' };
    });
  }, []);

  const activateMonarchPass = useCallback((plan: 'monthly' | 'annual') => {
    feedbackEngine.playArise();
    setState((prev) => ({
      ...prev,
      auth: {
        ...prev.auth,
        onboardingCompleted: true,
      },
      subscription: {
        isPro: true,
        plan,
        trialStartedAt: new Date().toISOString(),
      },
      activeScreen: 'status',
    }));
  }, []);

  const continueFreeRank = useCallback(() => {
    feedbackEngine.playClick();
    setState((prev) => {
      const wasCompleted = prev.auth.onboardingCompleted;
      return {
        ...prev,
        auth: {
          ...prev.auth,
          onboardingCompleted: true,
        },
        activeScreen: wasCompleted ? 'hunter' : 'status',
      };
    });
  }, []);

  const openPaywall = useCallback(() => {
    feedbackEngine.playSelect();
    setState((prev) => ({ ...prev, activeScreen: 'paywall' }));
  }, []);

  const openCalibrationFlow = useCallback(() => {
    feedbackEngine.playClick();
    setState((prev) => ({ ...prev, activeScreen: 'onboarding_1' }));
  }, []);

  const startDungeonDay = useCallback((dayNumber: number) => {
    feedbackEngine.playArise();
    setState((prev) => {
      const plan = prev.questPlan ?? generateQuestPlan(prev.calibration);
      const day = plan.days.find((d) => d.dayNumber === dayNumber) ?? plan.days[0];
      if (!day) return prev;

      const dungeon: ActiveDungeon = createActiveDungeonFromDay(
        day,
        prev.hunter.rank,
        prev.calibration.environment,
        prev.calibration.interest,
        prev.calibration.weightKg
      );

      return {
        ...prev,
        questPlan: plan,
        activeDungeon: dungeon,
        activeScreen: 'dungeon',
      };
    });
  }, []);

  const toggleDungeonSet = useCallback((exerciseId: string, setNumber: number) => {
    const currentDungeon = stateRef.current.activeDungeon;
    if (!currentDungeon) {
      return { completed: false, restSeconds: 60 };
    }

    const exTarget = currentDungeon.exercises.find((e) => e.id === exerciseId);
    const setTarget = exTarget?.sets.find((s) => s.setNumber === setNumber);
    if (!exTarget || !setTarget) {
      return { completed: false, restSeconds: 60 };
    }

    const wasCompleted = !setTarget.completed;
    const restSec = exTarget.restSeconds;

    setState((prev) => {
      if (!prev.activeDungeon) return prev;
      const updatedExercises = prev.activeDungeon.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) =>
            s.setNumber === setNumber ? { ...s, completed: wasCompleted } : s
          ),
        };
      });

      return {
        ...prev,
        activeDungeon: {
          ...prev.activeDungeon,
          exercises: updatedExercises,
        },
      };
    });

    if (wasCompleted) {
      feedbackEngine.playSetHit();
    } else {
      feedbackEngine.playClick();
    }

    return { completed: wasCompleted, restSeconds: restSec };
  }, []);

  const updateDungeonSetValues = useCallback(
    (
      exerciseId: string,
      setNumber: number,
      patch: { completedReps?: number; loadKg?: number }
    ) => {
      setState((prev) => {
        if (!prev.activeDungeon) return prev;
        return {
          ...prev,
          activeDungeon: {
            ...prev.activeDungeon,
            exercises: prev.activeDungeon.exercises.map((ex) => {
              if (ex.id !== exerciseId) return ex;
              return {
                ...ex,
                sets: ex.sets.map((s) => {
                  if (s.setNumber !== setNumber) return s;
                  const nextReps =
                    patch.completedReps !== undefined
                      ? Math.max(1, Math.min(100, patch.completedReps))
                      : s.completedReps;
                  const nextLoadKg =
                    patch.loadKg !== undefined ? Math.max(0, patch.loadKg) : s.loadKg;
                  return {
                    ...s,
                    completedReps: nextReps,
                    loadKg: nextLoadKg,
                    loadLabel: nextLoadKg > 0 ? `${nextLoadKg} KG` : 'BW',
                  };
                }),
              };
            }),
          },
        };
      });
    },
    []
  );

  const finishDungeon = useCallback((): DungeonRewardSummary | null => {
    const prevSnapshot = stateRef.current;
    const dungeon = prevSnapshot.activeDungeon;
    if (!dungeon) return null;

    const totalSets = dungeon.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
    const setsCompleted = dungeon.exercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
      0
    );

    if (setsCompleted === 0) return null;

    const completionRate = Math.round((setsCompleted / Math.max(1, totalSets)) * 100);
    const xpEarned = Math.max(
      50,
      Math.round(dungeon.xpReward * (0.45 + 0.55 * (completionRate / 100)))
    );

    const previousLevel = prevSnapshot.hunter.level;
    const previousRank = prevSnapshot.hunter.rank;

    let level = prevSnapshot.hunter.level;
    let xp = prevSnapshot.hunter.xp + xpEarned;
    let xpToNext = prevSnapshot.hunter.xpToNext;

    while (xp >= xpToNext) {
      xp -= xpToNext;
      level += 1;
      xpToNext = getXpForNextLevel(level);
    }

    const newRank = getRankForLevel(level);
    const leveledUp = level > previousLevel;
    const rankedUp = newRank !== previousRank;

    // Evaluate Personal Records for Shadow Ghost Vault
    const updatedRecords: Record<string, PersonalRecordEntry> = {
      ...prevSnapshot.personalRecords,
    };
    const prHighlights: string[] = [];
    const nowIso = new Date().toISOString();

    for (const ex of dungeon.exercises) {
      const doneSets = ex.sets.filter((s) => s.completed);
      if (doneSets.length === 0) continue;

      let bestSet = doneSets[0];
      for (const s of doneSets) {
        const curScore = bestSet.loadKg * 100 + bestSet.completedReps;
        const candScore = s.loadKg * 100 + s.completedReps;
        if (candScore > curScore) {
          bestSet = s;
        }
      }

      const existing = updatedRecords[ex.id];
      const existingScore = existing
        ? existing.bestLoadKg * 100 + existing.bestReps
        : -1;
      const candidateScore = bestSet.loadKg * 100 + bestSet.completedReps;

      if (!existing || candidateScore > existingScore) {
        updatedRecords[ex.id] = {
          exerciseId: ex.id,
          exerciseName: ex.name,
          bestReps: bestSet.completedReps,
          bestLoadKg: bestSet.loadKg,
          achievedAt: nowIso,
        };
        prHighlights.push(ex.name);
      }
    }

    const newPrCount = prHighlights.length;
    const nextRecovery = applyDungeonToRecovery(prevSnapshot.muscleRecovery, dungeon);

    const statGains: Record<RadarStatKey, number> = {
      STR: dungeon.interest === 'strength' ? 4 : 2,
      HYP: dungeon.interest === 'hypertrophy' ? 4 : 3,
      CON: completionRate >= 85 ? 4 : 2,
      REC: 2,
    };

    const summary: DungeonRewardSummary = {
      dungeonTitle: dungeon.headerTitle,
      questTitle: dungeon.questTitle,
      xpEarned,
      setsCompleted,
      totalSets,
      completionRate,
      previousRank,
      newRank,
      previousLevel,
      newLevel: level,
      leveledUp,
      rankedUp,
      newPrCount,
      prHighlights,
      statGains,
    };

    const historyEntry: DungeonHistoryEntry = {
      id: `hist-${Date.now()}`,
      completedAt: nowIso,
      title: dungeon.questTitle,
      rank: newRank,
      environment: dungeon.environment,
      interest: dungeon.interest,
      setsCompleted,
      totalSets,
      xpEarned,
      completionRate,
      newPrCount,
    };

    setState((prev) => ({
      ...prev,
      activeDungeon: null,
      hunter: {
        ...prev.hunter,
        level,
        rank: newRank,
        title: RANK_META[newRank].title,
        xp,
        xpToNext,
        radarStats: {
          STR: Math.min(99, prev.hunter.radarStats.STR + statGains.STR),
          HYP: Math.min(99, prev.hunter.radarStats.HYP + statGains.HYP),
          CON: Math.min(99, prev.hunter.radarStats.CON + statGains.CON),
          REC: Math.min(99, prev.hunter.radarStats.REC + statGains.REC),
        },
        dungeonsCleared: prev.hunter.dungeonsCleared + 1,
        totalSetsCompleted: prev.hunter.totalSetsCompleted + setsCompleted,
        totalVolumeScore: prev.hunter.totalVolumeScore + setsCompleted * 120,
      },
      muscleRecovery: nextRecovery,
      personalRecords: updatedRecords,
      history: [historyEntry, ...prev.history].slice(0, 20),
      activeScreen: 'quest_cleared',
    }));

    if (summary.leveledUp || summary.rankedUp) {
      feedbackEngine.playLevelUp();
    } else {
      feedbackEngine.playArise();
    }
    setLastRewardSummary(summary);

    return summary;
  }, []);

  const retreatDungeon = useCallback(() => {
    feedbackEngine.playAlert();
    setState((prev) => ({
      ...prev,
      activeDungeon: null,
      activeScreen: 'quests',
    }));
  }, []);

  const addExerciseToActiveDungeon = useCallback((meta: ExerciseMediaMeta) => {
    feedbackEngine.playSystemVerify();
    setState((prev) => {
      if (!prev.activeDungeon) return prev;
      const newId = `edb-${meta.exerciseId}-${Date.now()}`;
      const rir = prev.calibration.interest === 'hypertrophy' ? '1-2' : '2';
      const rpe = prev.calibration.interest === 'hypertrophy' ? '8-9' : '8';
      const newExercise = {
        id: newId,
        name: meta.sourceName,
        equipmentLabel: 'EXERCISEDB',
        primaryMuscles: ['Chest' as const],
        repRange: '10-12',
        targetRir: rir,
        targetRpe: rpe,
        restSeconds: 75,
        progressionRule: 'Add 1 rep or load increment once 12 reps completed @ RIR 1-2.',
        formCue: meta.instructions[0] ?? 'Control eccentric tempo and brace core.',
        customMedia: meta,
        sets: Array.from({ length: 3 }, (_, idx) => ({
          setNumber: idx + 1,
          targetReps: 12,
          completedReps: 12,
          loadLabel: 'BW',
          loadKg: 0,
          targetRir: rir,
          completed: false,
        })),
      };

      return {
        ...prev,
        activeDungeon: {
          ...prev.activeDungeon,
          exercises: [...prev.activeDungeon.exercises, newExercise],
          xpReward: prev.activeDungeon.xpReward + 35,
        },
      };
    });
  }, []);

  const addDatasetExerciseToDungeon = useCallback(
    (exercise: AdaptedDatasetExercise) => {
      feedbackEngine.playSystemVerify();
      setState((prev) => {
        if (!prev.activeDungeon) return prev;
        const nextEx = createDungeonExerciseFromDataset(exercise, prev.calibration, 0);
        const duplicate = prev.activeDungeon.exercises.some((e) => e.id === nextEx.id);
        const safeEx = duplicate
          ? { ...nextEx, id: `${nextEx.id}-${Date.now()}` }
          : nextEx;

        return {
          ...prev,
          activeDungeon: {
            ...prev.activeDungeon,
            exercises: [...prev.activeDungeon.exercises, safeEx],
            xpReward: prev.activeDungeon.xpReward + 35,
          },
        };
      });
    },
    []
  );

  const swapDungeonExercise = useCallback(
    (targetExerciseId: string, replacement: AdaptedDatasetExercise) => {
      feedbackEngine.playSystemVerify();
      setState((prev) => {
        if (!prev.activeDungeon) return prev;
        const target = prev.activeDungeon.exercises.find((e) => e.id === targetExerciseId);
        const completedCount = target
          ? target.sets.filter((s) => s.completed).length
          : 0;
        const nextEx = createDungeonExerciseFromDataset(
          replacement,
          prev.calibration,
          completedCount
        );
        const duplicate = prev.activeDungeon.exercises.some(
          (e) => e.id === nextEx.id && e.id !== targetExerciseId
        );
        const safeEx = duplicate
          ? { ...nextEx, id: `${nextEx.id}-${Date.now()}` }
          : nextEx;

        return {
          ...prev,
          activeDungeon: {
            ...prev.activeDungeon,
            exercises: prev.activeDungeon.exercises.map((e) =>
              e.id === targetExerciseId ? safeEx : e
            ),
          },
        };
      });
    },
    []
  );

  const incrementDailyTask = useCallback(
    (taskId: DailyQuestTask['id'], overrideValue?: number) => {
      feedbackEngine.playSetHit();
      setState((prev) => {
        if (prev.dailyQuest.rewardClaimed) return prev;
        const tasks = prev.dailyQuest.tasks.map((task) => {
          if (task.id !== taskId) return task;
          const nextVal =
            overrideValue !== undefined
              ? Math.min(task.target, Math.max(0, overrideValue))
              : task.current >= task.target
              ? 0
              : Math.min(task.target, Number((task.current + task.step).toFixed(1)));
          return { ...task, current: nextVal };
        });
        const completed = tasks.every((t) => t.current >= t.target);
        return {
          ...prev,
          dailyQuest: {
            ...prev.dailyQuest,
            tasks,
            completed,
          },
        };
      });
    },
    []
  );

  const claimDailyQuestReward = useCallback(() => {
    feedbackEngine.playLevelUp();
    setState((prev) => {
      if (!prev.dailyQuest.completed || prev.dailyQuest.rewardClaimed) return prev;

      const xpBonus = 120 + prev.hunter.level * 12;
      let level = prev.hunter.level;
      let xp = prev.hunter.xp + xpBonus;
      let xpToNext = prev.hunter.xpToNext;

      while (xp >= xpToNext) {
        xp -= xpToNext;
        level += 1;
        xpToNext = getXpForNextLevel(level);
      }
      const newRank = getRankForLevel(level);

      return {
        ...prev,
        hunter: {
          ...prev.hunter,
          level,
          rank: newRank,
          title: RANK_META[newRank].title,
          xp,
          xpToNext,
          streakDays: prev.hunter.streakDays + 1,
          radarStats: {
            STR: Math.min(99, prev.hunter.radarStats.STR + 2),
            HYP: Math.min(99, prev.hunter.radarStats.HYP + 1),
            CON: Math.min(99, prev.hunter.radarStats.CON + 4),
            REC: Math.min(99, prev.hunter.radarStats.REC + 4),
          },
        },
        dailyQuest: {
          ...prev.dailyQuest,
          rewardClaimed: true,
          penaltyZoneActive: false,
        },
      };
    });
  }, []);

  const togglePenaltyZonePreview = useCallback(() => {
    feedbackEngine.playAlert();
    setState((prev) => ({
      ...prev,
      dailyQuest: {
        ...prev.dailyQuest,
        penaltyZoneActive: !prev.dailyQuest.penaltyZoneActive,
      },
    }));
  }, []);

  const logMacroIntake = useCallback(
    (delta: { proteinGrams?: number; calories?: number }) => {
      feedbackEngine.playSetHit();
      const today = getTodayDateKey();
      setState((prev) => {
        const base =
          prev.macroCheckIn.dateKey === today
            ? prev.macroCheckIn
            : { dateKey: today, proteinLoggedGrams: 0, caloriesLogged: 0 };
        return {
          ...prev,
          macroCheckIn: {
            dateKey: today,
            proteinLoggedGrams: Math.max(
              0,
              Math.min(400, base.proteinLoggedGrams + (delta.proteinGrams ?? 0))
            ),
            caloriesLogged: Math.max(
              0,
              Math.min(7000, base.caloriesLogged + (delta.calories ?? 0))
            ),
          },
        };
      });
    },
    []
  );

  const resetMacroCheckIn = useCallback(() => {
    feedbackEngine.playClick();
    const today = getTodayDateKey();
    setState((prev) => ({
      ...prev,
      macroCheckIn: {
        dateKey: today,
        proteinLoggedGrams: 0,
        caloriesLogged: 0,
      },
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const next = !prev.hunter.soundEnabled;
      feedbackEngine.configure(next, prev.hunter.hapticsEnabled);
      if (next) feedbackEngine.playSelect();
      return {
        ...prev,
        hunter: { ...prev.hunter, soundEnabled: next },
      };
    });
  }, []);

  const toggleHaptics = useCallback(() => {
    setState((prev) => {
      const next = !prev.hunter.hapticsEnabled;
      feedbackEngine.configure(prev.hunter.soundEnabled, next);
      if (next) feedbackEngine.vibrate(25);
      return {
        ...prev,
        hunter: { ...prev.hunter, hapticsEnabled: next },
      };
    });
  }, []);

  const setTheme = useCallback((theme: ThemeId): boolean => {
    const cur = stateRef.current;
    if (!isThemeUnlocked(theme, cur.hunter.rank, cur.subscription.isPro)) {
      feedbackEngine.playAlert();
      return false;
    }
    feedbackEngine.playSelect();
    applyHudTheme(theme);
    setState((prev) => ({
      ...prev,
      hunter: { ...prev.hunter, theme },
    }));
    return true;
  }, []);

  const updateProfile = useCallback(
    (patch: {
      codename?: string;
      email?: string;
      bio?: string;
      rank?: HunterRank;
    }) => {
      feedbackEngine.playSystemVerify();
      setState((prev) => {
        const nextCodename =
          patch.codename !== undefined && patch.codename.trim()
            ? patch.codename.trim().toUpperCase().slice(0, 18)
            : prev.auth.codename;
        const nextRank = patch.rank ?? prev.hunter.rank;
        const nextLevel =
          patch.rank !== undefined && patch.rank !== prev.hunter.rank
            ? Math.max(prev.hunter.level, getStartingLevelForRank(patch.rank))
            : prev.hunter.level;

        return {
          ...prev,
          auth: {
            ...prev.auth,
            codename: nextCodename,
            email: patch.email !== undefined ? patch.email.trim() : prev.auth.email,
            bio: patch.bio !== undefined ? patch.bio.trim().slice(0, 140) : prev.auth.bio,
            awakeningRank: nextRank,
          },
          hunter: {
            ...prev.hunter,
            rank: nextRank,
            level: nextLevel,
            title: RANK_META[nextRank].title,
            xpToNext: getXpForNextLevel(nextLevel),
          },
        };
      });
    },
    []
  );

  const exportBackupJson = useCallback((): string => {
    feedbackEngine.playSystemVerify();
    return JSON.stringify(
      {
        app: 'REAWAKEN - Workout Personal Ai trainer',
        version: 3,
        exportedAt: new Date().toISOString(),
        state: stateRef.current,
      },
      null,
      2
    );
  }, []);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: true } | { ok: false; error: string } => {
      try {
        const parsed = JSON.parse(rawJson) as
          | { state?: SystemAriseState }
          | SystemAriseState;
        const candidate =
          parsed && typeof parsed === 'object' && 'state' in parsed && parsed.state
            ? parsed.state
            : (parsed as SystemAriseState);

        if (
          !candidate ||
          typeof candidate !== 'object' ||
          !candidate.hunter ||
          !candidate.calibration ||
          !candidate.dailyQuest ||
          !candidate.auth
        ) {
          feedbackEngine.playAlert();
          return { ok: false, error: 'Invalid REAWAKEN backup file format.' };
        }

        const defaults = createInitialState();
        const safeTheme: ThemeId = candidate.hunter.theme ?? 'cyan';
        const today = getTodayDateKey();
        const restoredCal = candidate.calibration ?? defaults.calibration;
        const restoredPlan = isQuestPlanValidForCalibration(
          candidate.questPlan ?? null,
          restoredCal
        )
          ? candidate.questPlan
          : generateQuestPlan(restoredCal);

        const restored: SystemAriseState = {
          ...defaults,
          ...candidate,
          questPlan: restoredPlan,
          activeDungeon: isActiveDungeonValidForCalibration(
            candidate.activeDungeon ?? null,
            restoredCal
          )
            ? candidate.activeDungeon ?? null
            : null,
          auth: {
            ...defaults.auth,
            ...candidate.auth,
            onboardingCompleted:
              candidate.auth.onboardingCompleted ?? Boolean(candidate.auth.authenticated),
          },
          subscription: {
            ...defaults.subscription,
            ...candidate.subscription,
          },
          hunter: {
            ...defaults.hunter,
            ...candidate.hunter,
            theme: safeTheme,
          },
          dailyQuest: {
            ...candidate.dailyQuest,
            tasks: migrateDailyTasks(candidate.dailyQuest.tasks, today),
          },
          macroCheckIn: candidate.macroCheckIn ?? defaults.macroCheckIn,
          muscleRecovery: candidate.muscleRecovery ?? defaults.muscleRecovery,
          personalRecords: candidate.personalRecords ?? {},
          activeScreen: candidate.auth.authenticated ? 'status' : 'auth',
        };

        applyHudTheme(safeTheme);
        setState(restored);
        feedbackEngine.playArise();
        return { ok: true };
      } catch {
        feedbackEngine.playAlert();
        return { ok: false, error: 'Could not parse JSON backup. Verify file or text.' };
      }
    },
    []
  );

  const generateTextReport = useCallback((): string => {
    const cur = stateRef.current;
    const p = computeScientificProtocol(cur.calibration);
    const prCount = Object.keys(cur.personalRecords).length;
    const lines = [
      `=== REAWAKEN - WORKOUT PERSONAL AI TRAINER — REPORT ===`,
      `Hunter: ${cur.auth.codename} (${cur.hunter.rank}-Rank | LV.${cur.hunter.level})`,
      `Pass: ${cur.subscription.isPro ? 'Shadow Monarch Pass' : 'Free E-Rank'}`,
      `Title: ${cur.hunter.title}`,
      `Protocol: ${p.summaryLine}`,
      `Split: ${p.splitTitle} (${cur.calibration.daysPerWeek}d/wk · ${cur.calibration.durationMin}m · ${cur.calibration.environment.toUpperCase()})`,
      `Biometrics: ${cur.calibration.weightKg} kg · ${cur.calibration.heightCm} cm`,
      `Radar Stats: STR ${cur.hunter.radarStats.STR} | HYP ${cur.hunter.radarStats.HYP} | CON ${cur.hunter.radarStats.CON} | REC ${cur.hunter.radarStats.REC}`,
      `Totals: ${cur.hunter.dungeonsCleared} Dungeons | ${cur.hunter.totalSetsCompleted} Sets | ${prCount} Shadow PRs | ${cur.hunter.streakDays}D Streak`,
      ``,
      `Recent Cleared Dungeons:`,
      ...(cur.history.length > 0
        ? cur.history
            .slice(0, 5)
            .map(
              (h) =>
                `- [${h.rank}] ${h.title}: ${h.setsCompleted}/${h.totalSets} sets (${h.completionRate}%) · +${h.xpEarned} XP`
            )
        : ['- No cleared dungeons recorded yet.']),
    ];
    return lines.join('\n');
  }, []);

  const resetSystemState = useCallback(() => {
    feedbackEngine.playAlert();
    const fresh = createInitialState();
    setLastRewardSummary(null);
    setState({ ...fresh, activeScreen: 'auth' });
  }, []);

  const clearRewardSummary = useCallback(() => {
    setLastRewardSummary(null);
    setState((prev) => ({
      ...prev,
      activeScreen: prev.activeScreen === 'quest_cleared' ? 'status' : prev.activeScreen,
    }));
  }, []);

  const value: SystemContextValue = {
    state,
    protocol,
    lastRewardSummary,
    clearRewardSummary,
    setActiveScreen,
    finishSplash,
    awakenHunter,
    instantGuestAwakening,
    lockToAuthScreen,
    updateCalibration,
    completeOnboardingStep1,
    completeOnboardingStep2,
    continueFromReveal,
    activateMonarchPass,
    continueFreeRank,
    openPaywall,
    openCalibrationFlow,
    startDungeonDay,
    toggleDungeonSet,
    updateDungeonSetValues,
    finishDungeon,
    retreatDungeon,
    addExerciseToActiveDungeon,
    addDatasetExerciseToDungeon,
    swapDungeonExercise,
    incrementDailyTask,
    claimDailyQuestReward,
    togglePenaltyZonePreview,
    logMacroIntake,
    resetMacroCheckIn,
    toggleSound,
    toggleHaptics,
    setTheme,
    updateProfile,
    exportBackupJson,
    importBackupJson,
    generateTextReport,
    resetSystemState,
  };

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}

export function useSystem(): SystemContextValue {
  const ctx = useContext(SystemContext);
  if (!ctx) {
    throw new Error('useSystem must be used inside SystemProvider');
  }
  return ctx;
}
