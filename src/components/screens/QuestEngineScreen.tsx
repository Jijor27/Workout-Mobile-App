import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Building2, Home, Info, Play, Swords } from 'lucide-react';
import { ExerciseMediaMeta, getExerciseMedia } from '../../data/exerciseMedia';
import { useSystem } from '../../context/SystemContext';
import { QuestExerciseTemplate } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { ExerciseDemoModal } from '../ExerciseDemoModal';
import {
  BottomSheet,
  HudFrame,
  SystemBracketButton,
} from '../HudPrimitives';

export function QuestEngineScreen() {
  const { state, protocol, updateCalibration, startDungeonDay } = useSystem();
  const plan = state.questPlan;
  const days = plan?.days ?? [];

  const [selectedDayNum, setSelectedDayNum] = useState<number>(days[0]?.dayNumber ?? 1);
  const [showScienceSheet, setShowScienceSheet] = useState(false);
  const [detailExercise, setDetailExercise] = useState<QuestExerciseTemplate | null>(null);
  const [demoModal, setDemoModal] = useState<{
    name: string;
    media: ExerciseMediaMeta | null;
  } | null>(null);

  const activeDay = days.find((d) => d.dayNumber === selectedDayNum) ?? days[0];

  function openDemo(ex: QuestExerciseTemplate) {
    feedbackEngine.playSelect();
    setDemoModal({
      name: ex.name,
      media: getExerciseMedia(ex.id, ex.mediaKey),
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 py-2"
    >
      {/* Top Home/Gym Quick Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
            AI QUEST SPLIT
          </div>
          <h1 className="font-display text-lg font-black text-white">
            {protocol.splitTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            feedbackEngine.playClick();
            setShowScienceSheet(true);
          }}
          className="min-h-[48px] px-3.5 rounded-xl border border-cyan-500/25 bg-[#0B1120]/90 inline-flex items-center gap-1.5 font-mono text-xs text-[#00F0FF]"
        >
          <BookOpen className="w-4 h-4" />
          <span>MEV</span>
        </button>
      </div>

      {/* Environment Toggle */}
      <div className="grid grid-cols-2 gap-2.5 p-1 rounded-2xl border border-cyan-500/20 bg-[#0B1120]/90">
        <button
          type="button"
          onClick={() => {
            feedbackEngine.playSelect();
            updateCalibration({ environment: 'home' });
          }}
          className={`min-h-[48px] rounded-xl font-display text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all ${
            state.calibration.environment === 'home'
              ? 'bg-[#00F0FF]/18 text-white border border-[#00F0FF]/60'
              : 'text-slate-400 hover:text-white border border-transparent'
          }`}
        >
          <Home className="w-4 h-4 text-[#00F0FF]" />
          <span>HOME WORKOUT</span>
        </button>

        <button
          type="button"
          onClick={() => {
            feedbackEngine.playSelect();
            updateCalibration({ environment: 'gym' });
          }}
          className={`min-h-[48px] rounded-xl font-display text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all ${
            state.calibration.environment === 'gym'
              ? 'bg-[#00F0FF]/18 text-white border border-[#00F0FF]/60'
              : 'text-slate-400 hover:text-white border border-transparent'
          }`}
        >
          <Building2 className="w-4 h-4 text-[#00F0FF]" />
          <span>GYM</span>
        </button>
      </div>

      {/* Day Selector Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((day) => {
          const active = activeDay?.dayNumber === day.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                setSelectedDayNum(day.dayNumber);
              }}
              className={`min-h-[48px] px-4 rounded-xl border shrink-0 font-mono text-xs font-bold transition-all ${
                active
                  ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white shadow-[0_0_16px_rgba(0,240,255,0.2)]'
                  : 'border-white/10 bg-[#0B1120]/90 text-slate-400 hover:text-white'
              }`}
            >
              DAY {String(day.dayNumber).padStart(2, '0')}
            </button>
          );
        })}
      </div>

      {/* Clean Exercise List: 1 Primary Metric + 1 Primary Action */}
      {activeDay && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div>
              <div className="font-display text-sm font-extrabold text-white">
                {activeDay.title}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                {activeDay.focusLabel} · ~{activeDay.estimatedMinutes} min
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#00F0FF]">
              {activeDay.totalSets} SETS
            </span>
          </div>

          <div className="space-y-3">
            {activeDay.exercises.map((ex, idx) => (
              <HudFrame key={ex.id} className="p-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    feedbackEngine.playClick();
                    setDetailExercise(ex);
                  }}
                  className="min-w-0 flex-1 text-left space-y-1 min-h-[48px] flex flex-col justify-center"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#00F0FF]">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-sm font-bold text-white truncate">
                      {ex.name}
                    </span>
                    <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </div>
                  <div className="font-mono text-xs text-slate-400">
                    {ex.sets} × {ex.repRange} · RIR {ex.targetRir}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openDemo(ex)}
                  aria-label={`Play form demo for ${ex.name}`}
                  className="min-h-[48px] px-3.5 rounded-xl border border-cyan-500/30 bg-[#00F0FF]/10 hover:bg-[#00F0FF]/20 text-[#00F0FF] inline-flex items-center gap-1.5 font-mono text-xs font-bold shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>DEMO</span>
                </button>
              </HudFrame>
            ))}
          </div>

          <SystemBracketButton
            size="lg"
            variant="cyan"
            onClick={() => startDungeonDay(activeDay.dayNumber)}
          >
            <Swords className="w-4 h-4" />
            <span>ENTER DAY {String(activeDay.dayNumber).padStart(2, '0')} DUNGEON →</span>
          </SystemBracketButton>
        </div>
      )}

      {/* HD Form Video Modal */}
      {demoModal && (
        <ExerciseDemoModal
          exerciseName={demoModal.name}
          media={demoModal.media}
          onClose={() => setDemoModal(null)}
        />
      )}

      {/* Slide-up BottomSheet for Secondary Exercise Details */}
      <BottomSheet
        isOpen={Boolean(detailExercise)}
        onClose={() => setDetailExercise(null)}
        eyebrow={detailExercise?.equipmentLabel ?? 'MOVEMENT PROTOCOL'}
        title={detailExercise?.name ?? ''}
      >
        {detailExercise && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
                <div className="font-mono text-[10px] text-slate-400">TARGET RPE</div>
                <div className="font-mono text-sm font-bold text-white mt-0.5">
                  {detailExercise.targetRpe}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
                <div className="font-mono text-[10px] text-slate-400">REST</div>
                <div className="font-mono text-sm font-bold text-white mt-0.5">
                  {detailExercise.restSeconds}s
                </div>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
                <div className="font-mono text-[10px] text-slate-400">MUSCLES</div>
                <div className="font-mono text-xs font-bold text-[#00F0FF] mt-0.5 truncate">
                  {detailExercise.primaryMuscles.join(', ')}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-cyan-500/20 bg-black/40 space-y-1">
              <div className="font-display text-xs font-bold text-[#00F0FF]">
                FORM CUE
              </div>
              <p className="font-mono text-xs text-slate-200 leading-relaxed">
                {detailExercise.formCue}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-white/10 bg-black/40 space-y-1">
              <div className="font-display text-xs font-bold text-slate-300">
                PROGRESSIVE OVERLOAD RULE
              </div>
              <p className="font-mono text-xs text-slate-400 leading-relaxed">
                {detailExercise.progressionRule}
              </p>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* BottomSheet for Weekly MEV Volume & Science */}
      <BottomSheet
        isOpen={showScienceSheet}
        onClose={() => setShowScienceSheet(false)}
        eyebrow="SCIENTIFIC HYPERTROPHY"
        title={protocol.summaryLine}
      >
        <p className="font-mono text-xs text-slate-300 leading-relaxed">
          {protocol.subtext}
        </p>

        {plan && (
          <div className="space-y-2.5 pt-2">
            <div className="font-display text-xs font-bold text-slate-300 uppercase">
              WEEKLY SETS PER MUSCLE
            </div>
            {(
              Object.entries(plan.weeklyMuscleVolume) as Array<[string, number]>
            ).map(([muscle, sets]) => (
              <div key={muscle} className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-slate-300">{muscle}</span>
                  <span className="text-[#00F0FF] font-bold">{sets} sets/wk</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#00F0FF]"
                    style={{ width: `${Math.min(100, Math.round((sets / 16) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </BottomSheet>
    </motion.div>
  );
}
