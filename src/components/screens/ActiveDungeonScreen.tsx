import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Check,
  Database,
  Ghost,
  Info,
  LogOut,
  Minus,
  Play,
  Plus,
  SkipForward,
  Sparkles,
  Swords,
  Timer,
} from 'lucide-react';
import {
  findDatasetExerciseByIdOrName,
  getHomeFilterMode,
  getSameMuscleAlternatives,
  resolveDemoMediaForDatasetExercise,
} from '../../data/exerciseDatasetAdapter';
import { ExerciseMediaMeta, getExerciseMedia } from '../../data/exerciseMedia';
import { useSystem } from '../../context/SystemContext';
import { feedbackEngine } from '../../utils/feedback';
import { ExerciseArchiveModal } from '../ExerciseArchiveModal';
import { ExerciseDemoModal } from '../ExerciseDemoModal';
import {
  BottomSheet,
  HudFrame,
  SystemBracketButton,
} from '../HudPrimitives';

export function ActiveDungeonScreen() {
  const {
    state,
    startDungeonDay,
    toggleDungeonSet,
    updateDungeonSetValues,
    finishDungeon,
    retreatDungeon,
    addDatasetExerciseToDungeon,
    swapDungeonExercise,
    setActiveScreen,
  } = useSystem();

  const dungeon = state.activeDungeon;
  const [selectedExIndex, setSelectedExIndex] = useState(0);

  // Floating Rest Timer state
  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(60);
  const [timerActive, setTimerActive] = useState(false);

  const [archiveMode, setArchiveMode] = useState<'closed' | 'add' | 'swap'>('closed');
  const [showSwapSheet, setShowSwapSheet] = useState(false);
  const [showAllGymInSwap, setShowAllGymInSwap] = useState(false);
  const [showCueSheet, setShowCueSheet] = useState(false);
  const [demoModal, setDemoModal] = useState<{
    name: string;
    media: ExerciseMediaMeta | null;
  } | null>(null);

  useEffect(() => {
    if (!timerActive) return;
    const interval = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          feedbackEngine.playTimerDone();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive]);

  useEffect(() => {
    if (!dungeon) {
      setSelectedExIndex(0);
      setTimerActive(false);
      setRestRemaining(0);
      return;
    }
    if (selectedExIndex >= dungeon.exercises.length) {
      setSelectedExIndex(Math.max(0, dungeon.exercises.length - 1));
    }
  }, [dungeon, selectedExIndex]);

  const currentEx = dungeon ? (dungeon.exercises[selectedExIndex] ?? dungeon.exercises[0]) : undefined;
  const preferredMode = getHomeFilterMode(state.calibration);

  const sameMuscleAlternatives = useMemo(() => {
    if (!currentEx) return [];
    return getSameMuscleAlternatives({
      currentNameOrId: currentEx.id,
      primaryMuscle: currentEx.primaryMuscleLabel,
      fallbackMuscleGroup: currentEx.primaryMuscles[0],
      preferredMode,
      includeGymExercises: showAllGymInSwap || preferredMode === 'gym_all',
    });
  }, [currentEx, preferredMode, showAllGymInSwap]);

  if (!dungeon) {
    const days = state.questPlan?.days ?? [];
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="py-6 space-y-5"
      >
        <HudFrame className="p-5 space-y-4 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl border border-cyan-500/30 bg-[#00F0FF]/10 flex items-center justify-center">
            <Swords className="w-7 h-7 text-[#00F0FF]" />
          </div>
          <div className="space-y-1">
            <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
              DUNGEON FOCUS MODE
            </div>
            <h2 className="font-display text-xl font-black text-white">
              NO GATE CURRENTLY OPEN
            </h2>
            <p className="font-mono text-xs text-slate-400">
              Select a calibrated training day to enter distraction-free Focus Mode.
            </p>
          </div>

          {days[0] && (
            <SystemBracketButton
              size="lg"
              variant="cyan"
              onClick={() => startDungeonDay(days[0].dayNumber)}
            >
              <Swords className="w-4 h-4" />
              <span>START DAY 01 · {days[0].title}</span>
            </SystemBracketButton>
          )}

          <button
            type="button"
            onClick={() => setActiveScreen('quests')}
            className="w-full min-h-[48px] rounded-xl border border-white/10 bg-black/40 font-mono text-xs text-slate-300 hover:text-white"
          >
            BROWSE ALL DAYS IN QUESTS →
          </button>
        </HudFrame>
      </motion.div>
    );
  }

  const totalSets = dungeon.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const completedSets = dungeon.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );

  const shadowPr = currentEx ? state.personalRecords[currentEx.id] : undefined;

  function handleToggleSet(exId: string, setNumber: number) {
    const res = toggleDungeonSet(exId, setNumber);
    if (res.completed) {
      setRestTotal(res.restSeconds);
      setRestRemaining(res.restSeconds);
      setTimerActive(true);
    }
  }

  function formatTimer(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  const restPct =
    restTotal > 0 ? Math.round(((restTotal - restRemaining) / restTotal) * 100) : 0;

  const isHomeCompatible = currentEx
    ? currentEx.isHomeCompatible ??
      (!currentEx.equipmentLabel.includes('BARBELL') &&
        !currentEx.equipmentLabel.includes('CABLE') &&
        !currentEx.equipmentLabel.includes('MACHINE'))
    : true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 py-2 pb-28"
    >
      {/* Compact Dungeon Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] tracking-[0.18em] text-[#00F0FF] uppercase truncate">
            BOSS: {dungeon.bossName}
          </div>
          <h1 className="font-display text-base font-black text-white truncate">
            {dungeon.questTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              setArchiveMode('add');
            }}
            aria-label="Add exercise from 80-exercise archive"
            className="min-w-[48px] min-h-[48px] px-3 rounded-xl border border-cyan-500/25 bg-[#0B1120]/90 inline-flex items-center gap-1.5 font-mono text-xs text-[#00F0FF]"
          >
            <Database className="w-4 h-4" />
            <span>+</span>
          </button>

          <button
            type="button"
            onClick={retreatDungeon}
            aria-label="Retreat from dungeon"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/10 bg-[#0B1120]/90 flex items-center justify-center text-slate-400 hover:text-[#FF2E63]"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overall Dungeon Set Progress */}
      <div className="space-y-1.5">
        <div className="flex justify-between font-mono text-[11px]">
          <span className="text-slate-400">DUNGEON SYNC</span>
          <span className="text-[#00F0FF] font-bold">
            {completedSets} / {totalSets} SETS CLEARED
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <motion.div
            animate={{ width: `${Math.round((completedSets / Math.max(1, totalSets)) * 100)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#00F0FF] to-[#8A2BE2]"
          />
        </div>
      </div>

      {/* Exercise Switcher Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {dungeon.exercises.map((ex, idx) => {
          const allDone = ex.sets.every((s) => s.completed);
          const active = idx === selectedExIndex;
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                setSelectedExIndex(idx);
              }}
              className={`min-h-[48px] px-3.5 rounded-xl border shrink-0 inline-flex items-center gap-2 font-mono text-xs font-bold transition-all ${
                active
                  ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-white shadow-[0_0_16px_rgba(0,240,255,0.2)]'
                  : allDone
                  ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-white/10 bg-[#0B1120]/90 text-slate-400 hover:text-white'
              }`}
            >
              <span>0{idx + 1}</span>
              {allDone && <Check className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </div>

      {/* FOCUS MODE: Single Exercise Card */}
      {currentEx && (
        <HudFrame className="p-4 sm:p-5 space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold border ${
                      isHomeCompatible
                        ? 'border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#00F0FF]'
                        : 'border-slate-500/40 bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    {isHomeCompatible ? '[HOME]' : '[GYM]'}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#00F0FF] uppercase">
                    {currentEx.primaryMuscleLabel ?? currentEx.primaryMuscles[0]} ·{' '}
                    {currentEx.datasetEquipment ?? currentEx.equipmentLabel}
                  </span>
                </div>
                <h2 className="font-display text-xl font-black text-white leading-tight">
                  {currentEx.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  setShowCueSheet(true);
                }}
                aria-label="Form cue and overload rule"
                className="min-w-[48px] min-h-[48px] rounded-xl border border-white/10 bg-black/40 flex items-center justify-center text-slate-300 hover:text-white shrink-0"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>

            {/* Action Bar: 1-Tap Swap + HD Demo */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  setShowAllGymInSwap(false);
                  setShowSwapSheet(true);
                }}
                className="min-h-[48px] px-3 rounded-xl border border-[#8A2BE2]/50 bg-[#8A2BE2]/15 text-[#E9D5FF] inline-flex items-center justify-center gap-1.5 font-mono text-xs font-bold"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>SWAP MOVEMENT</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  const ds =
                    findDatasetExerciseByIdOrName(currentEx.id) ??
                    findDatasetExerciseByIdOrName(currentEx.name);
                  setDemoModal({
                    name: currentEx.name,
                    media:
                      currentEx.customMedia ??
                      (ds
                        ? resolveDemoMediaForDatasetExercise(ds)
                        : getExerciseMedia(currentEx.id, currentEx.mediaKey)),
                  });
                }}
                className="min-h-[48px] px-3 rounded-xl border border-cyan-500/35 bg-[#00F0FF]/10 text-[#00F0FF] inline-flex items-center justify-center gap-1.5 font-mono text-xs font-bold"
              >
                <Play className="w-3.5 h-3.5" />
                <span>FORM DEMO</span>
              </button>
            </div>
          </div>

          {/* Shadow Ghost Previous PR Target Banner */}
          <div className="p-3.5 rounded-xl border border-[#8A2BE2]/40 bg-[#8A2BE2]/12 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Ghost className="w-4 h-4 text-[#D8B4FE] shrink-0" />
              <div className="font-mono text-xs text-slate-200 truncate">
                {shadowPr ? (
                  <>
                    <span className="text-[#D8B4FE] font-bold">SHADOW GHOST PR: </span>
                    {shadowPr.bestReps} REPS @{' '}
                    {shadowPr.bestLoadKg > 0 ? `${shadowPr.bestLoadKg} KG` : 'BW'}
                  </>
                ) : (
                  <>
                    <span className="text-[#D8B4FE] font-bold">GHOST TARGET: </span>
                    {currentEx.repRange} REPS · RIR {currentEx.targetRir} ·{' '}
                    {currentEx.restSeconds}s REST
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Large 52px Set Completion Rows */}
          <div className="space-y-3">
            {currentEx.sets.map((s) => (
              <div
                key={s.setNumber}
                className={`p-3 rounded-xl border transition-all space-y-3 ${
                  s.completed
                    ? 'border-[#00F0FF]/55 bg-[#00F0FF]/10'
                    : 'border-white/10 bg-[#05070D]/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-extrabold text-white tracking-wider">
                    SET 0{s.setNumber}
                  </span>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl border border-white/10 bg-black/50">
                      <button
                        type="button"
                        onClick={() => {
                          feedbackEngine.playClick();
                          updateDungeonSetValues(currentEx.id, s.setNumber, {
                            loadKg: Math.max(0, s.loadKg - 2),
                          });
                        }}
                        aria-label="Decrease load"
                        className="min-w-[40px] min-h-[48px] flex items-center justify-center text-slate-400 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-xs font-bold text-slate-200 px-1.5">
                        {s.loadLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          feedbackEngine.playClick();
                          updateDungeonSetValues(currentEx.id, s.setNumber, {
                            loadKg: s.loadKg + 2,
                          });
                        }}
                        aria-label="Increase load"
                        className="min-w-[40px] min-h-[48px] flex items-center justify-center text-slate-400 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center rounded-xl border border-white/10 bg-black/50">
                      <button
                        type="button"
                        onClick={() => {
                          feedbackEngine.playClick();
                          updateDungeonSetValues(currentEx.id, s.setNumber, {
                            completedReps: s.completedReps - 1,
                          });
                        }}
                        aria-label="Decrease reps"
                        className="min-w-[40px] min-h-[48px] flex items-center justify-center text-slate-400 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-xs font-bold text-white px-2">
                        {s.completedReps}R
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          feedbackEngine.playClick();
                          updateDungeonSetValues(currentEx.id, s.setNumber, {
                            completedReps: s.completedReps + 1,
                          });
                        }}
                        aria-label="Increase reps"
                        className="min-w-[40px] min-h-[48px] flex items-center justify-center text-slate-400 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Large 52px Set Completion Button */}
                <button
                  type="button"
                  onClick={() => handleToggleSet(currentEx.id, s.setNumber)}
                  className={`w-full min-h-[52px] rounded-xl border font-display text-xs font-extrabold tracking-[0.16em] uppercase inline-flex items-center justify-center gap-2 transition-all ${
                    s.completed
                      ? 'border-[#00F0FF] bg-[#00F0FF] text-[#05070D] shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                      : 'border-cyan-500/35 bg-[#00F0FF]/10 text-[#00F0FF] hover:bg-[#00F0FF]/20'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{s.completed ? 'SET CLEARED' : `LOG SET 0${s.setNumber}`}</span>
                </button>
              </div>
            ))}
          </div>
        </HudFrame>
      )}

      {/* Finish Dungeon CTA */}
      <SystemBracketButton
        size="lg"
        variant="violet"
        disabled={completedSets === 0}
        onClick={() => finishDungeon()}
      >
        <Sparkles className="w-4 h-4" />
        <span>ARISE // FINISH DUNGEON</span>
      </SystemBracketButton>

      {/* Floating Bottom Rest Timer Bar */}
      {(timerActive || restRemaining > 0) && (
        <div className="fixed bottom-[84px] inset-x-0 z-30 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto rounded-2xl border border-[#00F0FF]/50 bg-[#0B1120]/95 backdrop-blur-xl p-3 shadow-[0_0_28px_rgba(0,240,255,0.22)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#00F0FF] animate-pulse" />
                <span className="font-mono text-xs text-slate-300">REST TIMER</span>
                <span className="font-mono text-lg font-black text-[#00F0FF]">
                  {formatTimer(restRemaining)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRestRemaining((v) => Math.max(5, v - 15))}
                  className="min-h-[48px] px-3 rounded-xl border border-white/10 bg-black/50 font-mono text-xs text-slate-200"
                >
                  -15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestRemaining((v) => v + 15);
                    setRestTotal((t) => t + 15);
                  }}
                  className="min-h-[48px] px-3 rounded-xl border border-white/10 bg-black/50 font-mono text-xs text-slate-200"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    feedbackEngine.playClick();
                    setTimerActive(false);
                    setRestRemaining(0);
                  }}
                  aria-label="Skip rest timer"
                  className="min-w-[48px] min-h-[48px] rounded-xl border border-[#00F0FF]/40 bg-[#00F0FF]/15 flex items-center justify-center text-[#00F0FF]"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#00F0FF] transition-all duration-300"
                style={{ width: `${restPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* HD Demo Modal */}
      {demoModal && (
        <ExerciseDemoModal
          exerciseName={demoModal.name}
          media={demoModal.media}
          onClose={() => setDemoModal(null)}
        />
      )}

      {/* 80-Exercise Archive Modal (Add or Swap any movement) */}
      <ExerciseArchiveModal
        isOpen={archiveMode !== 'closed'}
        mode={archiveMode === 'swap' ? 'swap' : 'add'}
        initialMuscle={currentEx?.primaryMuscleLabel ?? 'All'}
        onClose={() => setArchiveMode('closed')}
        onSelectDatasetExercise={(selected) => {
          if (archiveMode === 'swap' && currentEx) {
            swapDungeonExercise(currentEx.id, selected);
          } else {
            addDatasetExerciseToDungeon(selected);
          }
          setArchiveMode('closed');
        }}
      />

      {/* 1-Tap Same-Muscle Swap BottomSheet */}
      <BottomSheet
        isOpen={showSwapSheet && Boolean(currentEx)}
        onClose={() => setShowSwapSheet(false)}
        eyebrow={`SAME-MUSCLE ALTERNATIVES // ${currentEx?.primaryMuscleLabel ?? currentEx?.primaryMuscles[0] ?? ''}`}
        title="1-Tap Movement Swap"
      >
        <div className="space-y-2.5">
          {preferredMode !== 'gym_all' && (
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                setShowAllGymInSwap((v) => !v);
              }}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border flex items-center justify-between font-mono text-xs ${
                showAllGymInSwap
                  ? 'border-[#8A2BE2] bg-[#8A2BE2]/20 text-white'
                  : 'border-cyan-500/25 bg-black/40 text-slate-300'
              }`}
            >
              <span>Show All Gym Exercises</span>
              <span className="font-bold text-[10px]">
                {showAllGymInSwap ? 'ON' : 'OFF'}
              </span>
            </button>
          )}

          {sameMuscleAlternatives.slice(0, 8).map(({ exercise, isSecondaryFallback }) => (
            <button
              key={exercise.id}
              type="button"
              onClick={() => {
                if (!currentEx) return;
                swapDungeonExercise(currentEx.id, exercise);
                setShowSwapSheet(false);
              }}
              className="w-full min-h-[60px] p-3.5 rounded-xl border border-cyan-500/20 bg-black/50 hover:border-[#00F0FF] flex items-center justify-between gap-2 text-left transition-all"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold border ${
                      exercise.isHomeCompatible
                        ? 'border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#00F0FF]'
                        : 'border-slate-500/40 bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    {exercise.isHomeCompatible ? '[HOME]' : '[GYM]'}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {exercise.equipment} · {exercise.movement_type}
                  </span>
                  {isSecondaryFallback && (
                    <span className="font-mono text-[9px] text-[#D8B4FE]">
                      Synergy
                    </span>
                  )}
                </div>
                <div className="font-display text-xs font-bold text-white truncate">
                  {exercise.name}
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-lg border border-[#8A2BE2]/50 bg-[#8A2BE2]/20 font-mono text-[10px] font-bold text-[#E9D5FF] shrink-0">
                SWAP
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setShowSwapSheet(false);
              setArchiveMode('swap');
            }}
            className="w-full min-h-[48px] rounded-xl border border-white/15 bg-white/5 font-mono text-xs text-slate-200 hover:text-white"
          >
            BROWSE ALL 80 EXERCISES IN ARCHIVE →
          </button>
        </div>
      </BottomSheet>

      {/* Coaching Cue Sheet */}
      <BottomSheet
        isOpen={showCueSheet && Boolean(currentEx)}
        onClose={() => setShowCueSheet(false)}
        eyebrow="EXECUTION GUIDE"
        title={currentEx?.name ?? ''}
      >
        {currentEx && (
          <div className="space-y-3">
            {currentEx.secondaryMuscles && currentEx.secondaryMuscles.length > 0 && (
              <div className="p-3 rounded-xl border border-white/10 bg-black/40">
                <div className="font-mono text-[10px] text-slate-400 mb-1.5">
                  SECONDARY SYNERGISTS
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentEx.secondaryMuscles.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded border border-white/10 bg-white/5 font-mono text-[10px] text-slate-300"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl border border-cyan-500/20 bg-black/40 space-y-1">
              <div className="font-display text-xs font-bold text-[#00F0FF]">
                COACHING CUE
              </div>
              <p className="font-mono text-xs text-slate-200 leading-relaxed">
                {currentEx.formCue}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-black/40 space-y-1">
              <div className="font-display text-xs font-bold text-slate-300">
                PROGRESSION TARGET
              </div>
              <p className="font-mono text-xs text-slate-400 leading-relaxed">
                {currentEx.progressionRule}
              </p>
            </div>
          </div>
        )}
      </BottomSheet>
    </motion.div>
  );
}
