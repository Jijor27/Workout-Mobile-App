import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckSquare,
  Database,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Swords,
  Timer,
  X,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ExerciseMediaMeta, getExerciseMedia } from '../../data/exerciseMedia';
import { feedbackEngine } from '../../utils/feedback';
import { ExerciseArchiveModal } from '../ExerciseArchiveModal';
import { ExerciseDemoModal } from '../ExerciseDemoModal';
import {
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

export function ActiveDungeonScreen() {
  const {
    state,
    startDungeonDay,
    toggleDungeonSet,
    updateDungeonSetValues,
    finishDungeon,
    retreatDungeon,
    addExerciseToActiveDungeon,
    setActiveScreen,
  } = useSystem();

  const dungeon = state.activeDungeon;

  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [restTotalSeconds, setRestTotalSeconds] = useState<number>(75);
  const [restRunning, setRestRunning] = useState<boolean>(false);
  const [restCompleteFlash, setRestCompleteFlash] = useState<boolean>(false);
  const [demoModal, setDemoModal] = useState<{
    name: string;
    media: ExerciseMediaMeta;
  } | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);

  // Keep Android / mobile screen awake during active workout
  useEffect(() => {
    if (!dungeon) return;
    type WakeLockSentinelLike = { release: () => Promise<void> };
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    let sentinel: WakeLockSentinelLike | null = null;
    if (nav.wakeLock) {
      void nav.wakeLock
        .request('screen')
        .then((s) => {
          sentinel = s;
        })
        .catch(() => undefined);
    }
    return () => {
      if (sentinel) {
        void sentinel.release().catch(() => undefined);
      }
    };
  }, [dungeon?.id]);

  useEffect(() => {
    if (!restRunning || restSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          setRestCompleteFlash(true);
          feedbackEngine.playTimerDone();
          window.setTimeout(() => setRestCompleteFlash(false), 3800);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restSecondsLeft]);

  function startRest(seconds: number) {
    setRestCompleteFlash(false);
    setRestTotalSeconds(seconds);
    setRestSecondsLeft(seconds);
    setRestRunning(true);
  }

  if (!dungeon) {
    const firstDay = state.questPlan?.days[0];
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="pt-6 pb-8"
      >
        <HudFrame showCrest className="p-6 pt-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2">
            <SystemExclamationBadge />
            <span className="font-display text-sm font-bold tracking-[0.14em] text-white">
              READY TO TRAIN
            </span>
          </div>
          <p className="text-sm text-slate-300 max-w-xs mx-auto">
            Launch your next Gate Day to track sets, reps, RIR, and rest intervals with demo
            videos.
          </p>

          <div className="space-y-2.5 max-w-xs mx-auto pt-1">
            {firstDay && (
              <SystemBracketButton onClick={() => startDungeonDay(firstDay.dayNumber)}>
                <Swords className="w-4 h-4" />
                <span>START DAY {firstDay.dayNumber}: {firstDay.title.toUpperCase()}</span>
              </SystemBracketButton>
            )}
            <button
              type="button"
              onClick={() => setActiveScreen('quest')}
              className="w-full py-2.5 font-mono text-xs tracking-wider uppercase border border-white/15 hover:border-white/30 text-slate-300 hover:text-white rounded-xl"
            >
              Choose Split Day
            </button>
          </div>
        </HudFrame>
      </motion.div>
    );
  }

  const totalSets = dungeon.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const completedSets = dungeon.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const syncProgress100 = Math.round((completedSets / Math.max(1, totalSets)) * 100);
  const timerPct =
    restTotalSeconds > 0 ? Math.round((restSecondsLeft / restTotalSeconds) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="pt-5 pb-10 space-y-4"
    >
      {/* Clean Dungeon Header + Sync Progress */}
      <HudFrame showCrest className="p-5 pt-7 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div
              className="font-mono text-[10px] tracking-[0.14em] uppercase truncate"
              style={{ color: 'var(--sys-accent)' }}
            >
              {dungeon.headerTitle}
            </div>
            <h1 className="font-display text-lg font-extrabold text-white truncate mt-0.5">
              DAY {dungeon.dayNumber}: {dungeon.questTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={retreatDungeon}
            title="Exit Workout"
            className="p-1.5 border border-white/15 hover:border-rose-400/60 text-slate-400 hover:text-rose-300 rounded-lg shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">
              {completedSets}/{totalSets} SETS · +{dungeon.xpReward} XP
            </span>
            <span className="font-bold" style={{ color: 'var(--sys-accent)' }}>
              [ {syncProgress100} / 100 ]
            </span>
          </div>
          <div className="h-2 bg-black/50 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${syncProgress100}%` }}
              transition={{ duration: 0.3 }}
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, var(--sys-accent), var(--sys-secondary))',
              }}
            />
          </div>
        </div>
      </HudFrame>

      {/* Compact Live Rest Timer */}
      <HudFrame
        variant={restCompleteFlash ? 'violet' : 'cyan'}
        className="px-4 py-3 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Timer
            className={`w-5 h-5 shrink-0 ${restRunning ? 'animate-pulse' : ''}`}
            style={{ color: restCompleteFlash ? 'var(--sys-secondary)' : 'var(--sys-accent)' }}
          />
          <div className="min-w-0">
            <div className="font-mono text-[10px] text-slate-400 uppercase">
              {restCompleteFlash ? 'REST COMPLETE — NEXT SET' : 'REST TIMER'}
            </div>
            <div className="font-mono text-xl font-extrabold text-white leading-tight">
              {Math.floor(restSecondsLeft / 60)}:
              {String(restSecondsLeft % 60).padStart(2, '0')}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {restSecondsLeft > 0 ? (
            <>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  setRestSecondsLeft((s) => s + 15);
                  setRestTotalSeconds((t) => Math.max(t, restSecondsLeft + 15));
                }}
                className="px-2.5 py-1.5 text-[11px] font-mono border border-white/15 bg-white/5 text-white rounded-lg"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  setRestRunning((r) => !r);
                }}
                className="p-2 border border-white/15 bg-white/5 text-white rounded-lg"
              >
                {restRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  setRestRunning(false);
                  setRestSecondsLeft(0);
                }}
                className="p-2 border border-white/10 text-slate-400 hover:text-white rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            [45, 60, 90].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  startRest(sec);
                }}
                className="px-2.5 py-1.5 text-[11px] font-mono border border-white/10 hover:border-white/30 bg-black/35 text-slate-300 hover:text-white rounded-lg"
              >
                {sec}s
              </button>
            ))
          )}
        </div>
      </HudFrame>

      {restSecondsLeft > 0 && (
        <div className="h-1 bg-white/5 rounded-full overflow-hidden -mt-2">
          <div
            className="h-full transition-all duration-700"
            style={{
              width: `${timerPct}%`,
              background: 'linear-gradient(90deg, var(--sys-accent), var(--sys-secondary))',
            }}
          />
        </div>
      )}

      {/* Spacious Exercise Cards */}
      <div className="space-y-4">
        {dungeon.exercises.map((exercise) => {
          const exDone = exercise.sets.filter((s) => s.completed).length;
          const allExDone = exDone === exercise.sets.length;
          const media = exercise.customMedia ?? getExerciseMedia(exercise.id, exercise.mediaKey);

          return (
            <HudFrame
              key={exercise.id}
              variant={allExDone ? 'violet' : 'cyan'}
              className="p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {media && (
                    <button
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setDemoModal({ name: exercise.name, media });
                      }}
                      className="relative w-12 h-12 rounded-lg overflow-hidden border border-white/15 bg-black shrink-0"
                    >
                      <img
                        src={media.imageUrl}
                        alt={exercise.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <Play className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
                      </span>
                    </button>
                  )}

                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-bold text-white truncate">
                      {exercise.name}
                    </h2>
                    <div className="font-mono text-[11px] text-slate-400 truncate">
                      {exercise.repRange} reps · RPE {exercise.targetRpe} · RIR {exercise.targetRir}
                    </div>
                  </div>
                </div>

                <span
                  className="font-mono text-xs font-bold shrink-0"
                  style={{ color: allExDone ? 'var(--sys-secondary)' : 'var(--sys-accent)' }}
                >
                  {exDone}/{exercise.sets.length}
                </span>
              </div>

              {/* Clean Set Rows */}
              <div className="space-y-2">
                {exercise.sets.map((setItem) => (
                  <div
                    key={setItem.setNumber}
                    style={
                      setItem.completed
                        ? {
                            borderColor: 'var(--sys-accent)',
                            backgroundColor: 'rgba(var(--sys-accent-rgb), 0.12)',
                          }
                        : undefined
                    }
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-all ${
                      setItem.completed ? '' : 'border-white/10 bg-black/35'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const res = toggleDungeonSet(exercise.id, setItem.setNumber);
                        if (res.completed) startRest(res.restSeconds);
                      }}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                    >
                      {setItem.completed ? (
                        <CheckSquare
                          className="w-5 h-5 shrink-0"
                          style={{ color: 'var(--sys-accent)' }}
                        />
                      ) : (
                        <Square className="w-5 h-5 text-slate-500 shrink-0" />
                      )}

                      <div className="font-mono text-xs text-white truncate">
                        Set {setItem.setNumber}:{' '}
                        <span className="font-bold">{setItem.completedReps} Reps</span>{' '}
                        <span style={{ color: 'var(--sys-accent)' }}>
                          {setItem.completed ? '| Complete' : `· ${setItem.loadLabel}`}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={setItem.completed}
                        onClick={() => {
                          feedbackEngine.playClick();
                          updateDungeonSetValues(exercise.id, setItem.setNumber, {
                            completedReps: setItem.completedReps - 1,
                          });
                        }}
                        aria-label="Decrease reps"
                        className="p-1.5 border border-white/10 bg-white/5 text-slate-300 disabled:opacity-35 rounded-lg"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={setItem.completed}
                        onClick={() => {
                          feedbackEngine.playClick();
                          updateDungeonSetValues(exercise.id, setItem.setNumber, {
                            completedReps: setItem.completedReps + 1,
                          });
                        }}
                        aria-label="Increase reps"
                        className="p-1.5 border border-white/10 bg-white/5 text-slate-300 disabled:opacity-35 rounded-lg"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </HudFrame>
          );
        })}
      </div>

      {/* Add Bonus Movement + Complete Workout */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          onClick={() => {
            feedbackEngine.playClick();
            setArchiveOpen(true);
          }}
          className="w-full py-2.5 px-4 border border-white/15 bg-white/5 hover:border-white/30 text-slate-200 font-mono text-xs tracking-wider uppercase rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Database className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
          <span>+ Add Movement From Video Archive</span>
        </button>

        <SystemBracketButton
          type="button"
          variant="violet"
          disabled={completedSets === 0}
          onClick={finishDungeon}
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {completedSets === 0
              ? 'COMPLETE AT LEAST 1 SET'
              : `ARISE / FINISH DUNGEON (${syncProgress100}%)`}
          </span>
        </SystemBracketButton>
      </div>

      {demoModal && (
        <ExerciseDemoModal
          exerciseName={demoModal.name}
          media={demoModal.media}
          onClose={() => setDemoModal(null)}
        />
      )}

      <ExerciseArchiveModal
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onAddExercise={(meta) => {
          addExerciseToActiveDungeon(meta);
          setArchiveOpen(false);
        }}
      />
    </motion.div>
  );
}
