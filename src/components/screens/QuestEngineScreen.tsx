import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Building2, Home, Info, Play, Swords } from 'lucide-react';
import {
  DATASET_COUNTS,
  findDatasetExerciseByIdOrName,
  getHomeFilterMode,
  resolveDemoMediaForDatasetExercise,
} from '../../data/exerciseDatasetAdapter';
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
  const isHome = state.calibration.environment === 'home';
  const activeMode = getHomeFilterMode(state.calibration);

  function openDemo(ex: QuestExerciseTemplate) {
    feedbackEngine.playSelect();
    const ds = findDatasetExerciseByIdOrName(ex.id) ?? findDatasetExerciseByIdOrName(ex.name);
    setDemoModal({
      name: ex.name,
      media: ds ? resolveDemoMediaForDatasetExercise(ds) : getExerciseMedia(ex.id, ex.mediaKey),
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 py-2"
    >
      {/* Split Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
            AI QUEST SPLIT // {DATASET_COUNTS.total}-EXERCISE DB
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
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5 p-1 rounded-2xl border border-cyan-500/20 bg-[#0B1120]/90">
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              updateCalibration({ environment: 'home' });
            }}
            className={`min-h-[48px] rounded-xl font-display text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all ${
              isHome
                ? 'bg-[#00F0FF]/18 text-white border border-[#00F0FF]/60'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Home className="w-4 h-4 text-[#00F0FF]" />
            <span>HOME ({DATASET_COUNTS.homeTotal})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              updateCalibration({ environment: 'gym' });
            }}
            className={`min-h-[48px] rounded-xl font-display text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all ${
              !isHome
                ? 'bg-[#00F0FF]/18 text-white border border-[#00F0FF]/60'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Building2 className="w-4 h-4 text-[#00F0FF]" />
            <span>GYM ({DATASET_COUNTS.total})</span>
          </button>
        </div>

        {/* Sub-toggle when HOME WORKOUT is active */}
        {isHome && (
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ homeGear: ['bodyweight'] });
              }}
              className={`min-h-[48px] px-2 rounded-xl border font-mono text-[10px] font-bold transition-all ${
                activeMode === 'no_equipment'
                  ? 'border-[#00F0FF] bg-[#00F0FF]/14 text-white'
                  : 'border-white/10 bg-[#0B1120]/90 text-slate-400 hover:text-white'
              }`}
            >
              BW Only ({DATASET_COUNTS.bodyweightTotal})
            </button>
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ homeGear: ['dumbbells'] });
              }}
              className={`min-h-[48px] px-2 rounded-xl border font-mono text-[10px] font-bold transition-all ${
                activeMode === 'dumbbell_only'
                  ? 'border-[#00F0FF] bg-[#00F0FF]/14 text-white'
                  : 'border-white/10 bg-[#0B1120]/90 text-slate-400 hover:text-white'
              }`}
            >
              Dumbbell Only ({DATASET_COUNTS.dumbbellTotal})
            </button>
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ homeGear: ['bodyweight', 'dumbbells'] });
              }}
              className={`min-h-[48px] px-2 rounded-xl border font-mono text-[10px] font-bold transition-all ${
                activeMode === 'home_gear'
                  ? 'border-[#00F0FF] bg-[#00F0FF]/14 text-white'
                  : 'border-white/10 bg-[#0B1120]/90 text-slate-400 hover:text-white'
              }`}
            >
              BW + DB ({DATASET_COUNTS.homeTotal})
            </button>
          </div>
        )}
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

      {/* Exercise Cards */}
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
            {activeDay.exercises.map((ex, idx) => {
              const homeCompatible = ex.isHomeCompatible ?? ex.environment === 'home';
              const primaryLabel = ex.primaryMuscleLabel ?? ex.primaryMuscles[0];
              const secondaryList = ex.secondaryMuscles ?? [];

              return (
                <HudFrame key={ex.id} className="p-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      feedbackEngine.playClick();
                      setDetailExercise(ex);
                    }}
                    className="min-w-0 flex-1 text-left space-y-1.5 min-h-[48px] flex flex-col justify-center"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold border ${
                          homeCompatible
                            ? 'border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                            : 'border-slate-500/40 bg-slate-800/80 text-slate-300'
                        }`}
                      >
                        {homeCompatible ? '[HOME]' : '[GYM]'}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {ex.datasetEquipment ?? ex.equipmentLabel} ·{' '}
                        {ex.movementType ?? 'Compound'}
                      </span>
                      <Info className="w-3 h-3 text-slate-500 shrink-0" />
                    </div>

                    <div className="font-display text-sm font-bold text-white truncate">
                      <span className="font-mono text-[11px] text-[#00F0FF] mr-1.5">
                        0{idx + 1}
                      </span>
                      {ex.name}
                    </div>

                    <div className="font-mono text-xs text-slate-300">
                      {ex.sets} × {ex.repRange} · RIR {ex.targetRir} · {ex.restSeconds}s
                    </div>

                    {/* primary_muscle + secondary_muscles tags */}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      <span className="px-2 py-0.5 rounded-md border border-cyan-500/30 bg-[#00F0FF]/10 font-mono text-[9px] font-bold text-[#00F0FF]">
                        {primaryLabel}
                      </span>
                      {secondaryList.slice(0, 3).map((sec) => (
                        <span
                          key={sec}
                          className="px-1.5 py-0.5 rounded-md border border-white/10 bg-white/[0.03] font-mono text-[9px] text-slate-400"
                        >
                          {sec}
                        </span>
                      ))}
                      {ex.isSecondaryFallback && (
                        <span className="px-1.5 py-0.5 rounded-md border border-[#8A2BE2]/40 bg-[#8A2BE2]/15 font-mono text-[9px] text-[#D8B4FE]">
                          Synergy Pick
                        </span>
                      )}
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
              );
            })}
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

      {/* Slide-up BottomSheet for Exercise Science & Form */}
      <BottomSheet
        isOpen={Boolean(detailExercise)}
        onClose={() => setDetailExercise(null)}
        eyebrow={`${detailExercise?.datasetEquipment ?? detailExercise?.equipmentLabel ?? 'EXERCISE'} // ${detailExercise?.movementType ?? 'PROTOCOL'}`}
        title={detailExercise?.name ?? ''}
      >
        {detailExercise && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
                <div className="font-mono text-[10px] text-slate-400">RIR / RPE</div>
                <div className="font-mono text-xs font-bold text-white mt-0.5">
                  RIR {detailExercise.targetRir} · {detailExercise.targetRpe}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
                <div className="font-mono text-[10px] text-slate-400">REST</div>
                <div className="font-mono text-sm font-bold text-white mt-0.5">
                  {detailExercise.restSeconds}s
                </div>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
                <div className="font-mono text-[10px] text-slate-400">PRIMARY</div>
                <div className="font-mono text-xs font-bold text-[#00F0FF] mt-0.5 truncate">
                  {detailExercise.primaryMuscleLabel ?? detailExercise.primaryMuscles[0]}
                </div>
              </div>
            </div>

            {detailExercise.secondaryMuscles && detailExercise.secondaryMuscles.length > 0 && (
              <div className="p-3 rounded-xl border border-white/10 bg-black/40">
                <div className="font-mono text-[10px] text-slate-400 mb-1.5">
                  SECONDARY MUSCLES
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detailExercise.secondaryMuscles.map((m) => (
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
