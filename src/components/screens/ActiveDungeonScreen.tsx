import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckSquare,
  Database,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Skull,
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

  // Keep Android / mobile screen awake during active dungeon sessions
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
        className="pt-4 pb-6"
      >
        <HudFrame showCrest variant="cyan" className="p-5 sm:p-6 pt-8 text-center">
          <div className="inline-flex items-center gap-2 mb-3">
            <SystemExclamationBadge variant="cyan" />
            <span className="font-display text-sm font-bold tracking-[0.18em] text-[#00F0FF]">
              NO GATE CURRENTLY OPEN
            </span>
          </div>
          <p className="text-sm text-slate-300 mb-5 max-w-sm mx-auto">
            Select a split day from your generated Quest Plan or open Gate Day 1 immediately to
            begin tracking sets, RIR, and rest intervals.
          </p>

          <div className="space-y-2.5 max-w-xs mx-auto">
            {firstDay && (
              <SystemBracketButton onClick={() => startDungeonDay(firstDay.dayNumber)}>
                <Swords className="w-4 h-4 text-[#00F0FF]" />
                <span>ENTER DAY {firstDay.dayNumber}: {firstDay.title.toUpperCase()}</span>
              </SystemBracketButton>
            )}
            <button
              type="button"
              onClick={() => setActiveScreen('quest')}
              className="w-full py-2.5 font-mono text-xs tracking-wider uppercase border border-[#223456] hover:border-[#00F0FF]/50 text-slate-300 hover:text-white rounded-[3px] transition-colors"
            >
              Browse All Split Gates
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
      transition={{ duration: 0.25 }}
      className="pt-4 pb-8 space-y-4"
    >
      {/* ACTIVE DUNGEON HEADER */}
      <HudFrame showCrest variant="cyan" className="p-4 sm:p-5 pt-7">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <SystemExclamationBadge variant="cyan" shape="square" />
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#00F0FF] uppercase">
                {dungeon.headerTitle}
              </div>
              <h1 className="font-display text-base sm:text-lg font-extrabold text-white tracking-wide truncate mt-0.5">
                DAY {dungeon.dayNumber}: {dungeon.questTitle}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={retreatDungeon}
            title="Exit Dungeon"
            className="shrink-0 p-1.5 border border-[#223456] hover:border-[#FF2E63]/60 text-slate-400 hover:text-[#FF2E63] rounded-[2px] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Boss & Overall [ 0 / 100 ] Completion Meter */}
        <div className="bg-[#05070D]/85 border border-[#00F0FF]/35 rounded-[3px] p-3">
          <div className="flex items-center justify-between text-xs font-mono mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[#C084FC] font-bold truncate">
              <Skull className="w-3.5 h-3.5 text-[#8A2BE2] shrink-0" />
              BOSS: {dungeon.bossName.toUpperCase()}
            </span>
            <span className="text-[#00F0FF] font-extrabold shrink-0">
              [ {syncProgress100} / 100 ]
            </span>
          </div>

          <div className="h-2.5 bg-[#0F1326] border border-[#223456] rounded-[2px] overflow-hidden">
            <motion.div
              animate={{ width: `${syncProgress100}%` }}
              transition={{ duration: 0.3 }}
              className="h-full bg-gradient-to-r from-[#1E6BFF] via-[#00F0FF] to-[#8A2BE2]"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mt-1.5">
            <span>
              SETS LOGGED: <strong className="text-white">{completedSets}</strong> / {totalSets}
            </span>
            <span className="text-[#00F0FF]">REWARD: +{dungeon.xpReward} XP</span>
          </div>
        </div>
      </HudFrame>

      {/* LIVE REST TIMER */}
      <HudFrame
        variant={restCompleteFlash ? 'violet' : 'cyan'}
        className={`p-3.5 sm:p-4 transition-all ${
          restRunning ? 'shadow-[0_0_24px_rgba(0,240,255,0.3)]' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-full border-2 flex items-center justify-center shrink-0 ${
                restRunning
                  ? 'border-[#00F0FF] bg-[#00F0FF]/15 animate-pulse-glow'
                  : restCompleteFlash
                  ? 'border-[#8A2BE2] bg-[#8A2BE2]/25'
                  : 'border-[#223456] bg-[#05070D]'
              }`}
            >
              <Timer
                className={`w-5 h-5 ${
                  restRunning
                    ? 'text-[#00F0FF]'
                    : restCompleteFlash
                    ? 'text-[#C084FC]'
                    : 'text-[#5B77A3]'
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                {restCompleteFlash ? '[!] REST COMPLETE — ENGAGE NEXT SET' : 'LIVE REST TIMER'}
              </div>
              <div className="font-mono text-2xl font-extrabold text-white tracking-wider leading-tight">
                {Math.floor(restSecondsLeft / 60)}:
                {String(restSecondsLeft % 60).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Timer Controls */}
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
                  className="px-2 py-1.5 text-[11px] font-mono border border-[#00F0FF]/50 text-[#00F0FF] hover:bg-[#00F0FF]/15 rounded-[2px]"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    feedbackEngine.playClick();
                    setRestRunning((r) => !r);
                  }}
                  aria-label={restRunning ? 'Pause timer' : 'Resume timer'}
                  className="p-2 border border-[#00F0FF]/50 text-[#00F0FF] hover:bg-[#00F0FF]/15 rounded-[2px]"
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
                  aria-label="Reset timer"
                  className="p-2 border border-[#223456] text-slate-400 hover:text-white rounded-[2px]"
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
                  className="px-2.5 py-1.5 text-[11px] font-mono border border-[#223456] hover:border-[#00F0FF] bg-[#05070D]/80 text-slate-300 hover:text-[#00F0FF] rounded-[2px] transition-colors"
                >
                  {sec}s
                </button>
              ))
            )}
          </div>
        </div>

        <AnimatePresence>
          {restSecondsLeft > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-2.5 h-1.5 bg-[#05070D] rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-r from-[#00F0FF] to-[#8A2BE2] transition-all duration-700"
                style={{ width: `${timerPct}%` }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </HudFrame>

      {/* EXERCISE CARDS */}
      <div className="space-y-3.5">
        {dungeon.exercises.map((exercise, exIdx) => {
          const exDone = exercise.sets.filter((s) => s.completed).length;
          const allExDone = exDone === exercise.sets.length;
          const media = exercise.customMedia ?? getExerciseMedia(exercise.id);

          return (
            <HudFrame
              key={exercise.id}
              variant={allExDone ? 'violet' : 'cyan'}
              className="p-4"
            >
              <div className="flex items-start justify-between gap-2.5 border-b border-[#00F0FF]/20 pb-2.5 mb-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {media && (
                    <button
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setDemoModal({ name: exercise.name, media });
                      }}
                      title="Watch form demonstration video"
                      className="relative w-12 h-12 rounded-[3px] overflow-hidden border border-[#00F0FF]/45 bg-[#0B0E1B] shrink-0"
                    >
                      <img
                        src={media.imageUrl}
                        alt={exercise.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-0 bg-[#05070D]/30 flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 text-[#00F0FF] drop-shadow-[0_0_6px_#00F0FF]" />
                      </span>
                    </button>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#00F0FF] font-bold">
                        0{exIdx + 1}
                      </span>
                      <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                        {exercise.name}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="px-1.5 py-0.5 text-[10px] font-mono border border-[#00F0FF]/35 bg-[#05070D] text-[#00F0FF] rounded-[2px]">
                        {exercise.equipmentLabel}
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] font-mono border border-[#8A2BE2]/45 bg-[#191033] text-[#D8B4FE] rounded-[2px]">
                        RPE {exercise.targetRpe} • RIR {exercise.targetRir}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        TARGET {exercise.repRange}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 flex flex-col items-end gap-1">
                  <span
                    className={`font-mono text-xs font-bold ${
                      allExDone ? 'text-[#C084FC]' : 'text-[#00F0FF]'
                    }`}
                  >
                    [ {exDone} / {exercise.sets.length} ]
                  </span>
                  {media && (
                    <button
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setDemoModal({ name: exercise.name, media });
                      }}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono border border-[#00F0FF]/45 bg-[#00F0FF]/10 text-[#00F0FF] rounded-[2px]"
                    >
                      <Play className="w-2.5 h-2.5" /> FORM
                    </button>
                  )}
                </div>
              </div>

              {/* Set Logger Rows */}
              <div className="space-y-2">
                {exercise.sets.map((setItem) => (
                  <div
                    key={setItem.setNumber}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-[3px] border transition-all ${
                      setItem.completed
                        ? 'border-[#00F0FF]/70 bg-[#0F2442]/70 shadow-[0_0_12px_rgba(0,240,255,0.16)]'
                        : 'border-[#223456] bg-[#05070D]/80'
                    }`}
                  >
                    {/* Clickable Checkbox + Label */}
                    <button
                      type="button"
                      onClick={() => {
                        const res = toggleDungeonSet(exercise.id, setItem.setNumber);
                        if (res.completed) {
                          startRest(res.restSeconds);
                        }
                      }}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                    >
                      {setItem.completed ? (
                        <CheckSquare className="w-5 h-5 text-[#00F0FF] shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-[#5B77A3] shrink-0" />
                      )}

                      <div className="min-w-0">
                        <div className="font-mono text-xs font-bold text-white truncate">
                          Set {setItem.setNumber}: {setItem.completedReps} Reps{' '}
                          <span className="text-[#00F0FF]">
                            {setItem.completed ? '| Complete' : `| RIR ${setItem.targetRir}`}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          Load: {setItem.loadLabel}
                        </div>
                      </div>
                    </button>

                    {/* Quick Load & Rep Steppers */}
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={setItem.completed || setItem.loadKg <= 0}
                          onClick={() => {
                            feedbackEngine.playClick();
                            updateDungeonSetValues(exercise.id, setItem.setNumber, {
                              loadKg: Math.max(0, setItem.loadKg - 2.5),
                            });
                          }}
                          aria-label="Decrease load"
                          className="px-1.5 py-1 border border-[#223456] bg-[#0B0E1B] text-[10px] font-mono text-slate-300 hover:border-[#00F0FF]/60 disabled:opacity-35 rounded-[2px]"
                        >
                          -
                        </button>
                        <span className="w-11 text-center font-mono text-[10px] text-[#00F0FF]">
                          {setItem.loadKg > 0 ? `${setItem.loadKg}k` : 'BW'}
                        </span>
                        <button
                          type="button"
                          disabled={setItem.completed}
                          onClick={() => {
                            feedbackEngine.playClick();
                            updateDungeonSetValues(exercise.id, setItem.setNumber, {
                              loadKg: setItem.loadKg + 2.5,
                            });
                          }}
                          aria-label="Increase load"
                          className="px-1.5 py-1 border border-[#223456] bg-[#0B0E1B] text-[10px] font-mono text-slate-300 hover:border-[#00F0FF]/60 disabled:opacity-35 rounded-[2px]"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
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
                          className="p-1.5 border border-[#223456] bg-[#0B0E1B] text-slate-300 hover:border-[#00F0FF]/60 disabled:opacity-40 rounded-[2px]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-bold text-white">
                          {setItem.completedReps}
                        </span>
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
                          className="p-1.5 border border-[#223456] bg-[#0B0E1B] text-slate-300 hover:border-[#00F0FF]/60 disabled:opacity-40 rounded-[2px]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-2.5 text-[11px] text-slate-400 font-hud">
                <Flame className="w-3 h-3 text-[#00F0FF] inline mr-1" />
                {exercise.formCue}
              </p>
            </HudFrame>
          );
        })}
      </div>

      {/* ADD BONUS EXERCISE + ARISE / FINISH DUNGEON CTA */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          onClick={() => {
            feedbackEngine.playClick();
            setArchiveOpen(true);
          }}
          className="w-full py-2.5 px-4 border border-[#00F0FF]/40 bg-[#0B0E1B]/90 hover:border-[#00F0FF] text-[#00F0FF] font-mono text-xs tracking-wider uppercase rounded-[3px] inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Database className="w-3.5 h-3.5" />
          <span>+ ADD MOVEMENT FROM EXERCISEDB ARCHIVE</span>
        </button>

        <SystemBracketButton
          type="button"
          variant="violet"
          disabled={completedSets === 0}
          onClick={finishDungeon}
        >
          <Sparkles className="w-4 h-4 text-[#C084FC]" />
          <span>
            {completedSets === 0
              ? 'COMPLETE AT LEAST 1 SET TO FINISH'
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
