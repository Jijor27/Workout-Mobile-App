import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Database,
  Play,
  SlidersHorizontal,
  Swords,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ExerciseMediaMeta, getExerciseMedia } from '../../data/exerciseMedia';
import { MuscleGroup } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { ExerciseArchiveModal } from '../ExerciseArchiveModal';
import { ExerciseDemoModal } from '../ExerciseDemoModal';
import { HudFrame, SystemBracketButton } from '../HudPrimitives';

const MUSCLE_ORDER: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Quads',
  'Hamstrings',
  'Arms',
  'Core',
];

export function QuestEngineScreen() {
  const { state, generateAndOpenQuest, startDungeonDay, setActiveScreen } = useSystem();
  const plan = state.questPlan;
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [showMevMatrix, setShowMevMatrix] = useState(false);
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [demoModal, setDemoModal] = useState<{
    name: string;
    media: ExerciseMediaMeta;
  } | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);

  useEffect(() => {
    if (plan && !plan.days.some((d) => d.dayNumber === selectedDayNum)) {
      setSelectedDayNum(plan.days[0]?.dayNumber ?? 1);
    }
  }, [plan, selectedDayNum]);

  if (!plan) {
    return (
      <div className="pt-6">
        <HudFrame showCrest className="p-6 pt-8 text-center space-y-4">
          <h2 className="font-display text-lg text-white">NO QUEST GENERATED YET</h2>
          <SystemBracketButton onClick={generateAndOpenQuest}>
            GENERATE QUEST FROM CALIBRATION
          </SystemBracketButton>
        </HudFrame>
      </div>
    );
  }

  const activeDay = plan.days.find((d) => d.dayNumber === selectedDayNum) ?? plan.days[0];
  const { protocol, calibrationSnapshot } = plan;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="pt-5 pb-8 space-y-4"
    >
      {/* Clean Split Overview Card */}
      <HudFrame showCrest className="p-5 pt-7 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div
              className="font-mono text-[10px] tracking-[0.2em] uppercase"
              style={{ color: 'var(--sys-accent)' }}
            >
              {calibrationSnapshot.environment === 'home' ? 'HOME PROTOCOL' : 'GYM PROTOCOL'} ·{' '}
              {calibrationSnapshot.daysPerWeek}D / {calibrationSnapshot.durationMin}M
            </div>
            <h1 className="font-display text-lg font-extrabold text-white tracking-wide mt-0.5 truncate">
              {plan.splitName}
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              MEV {protocol.mevSetsPerWeek} Sets · RIR {protocol.rirRange} · RPE {protocol.rpeRange}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playClick();
                setArchiveOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-mono border border-white/15 bg-white/5 hover:border-white/30 text-white rounded-lg"
            >
              <Database className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
              Archive
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('calibration')}
              className="p-1.5 border border-white/15 bg-white/5 hover:border-white/30 text-slate-300 rounded-lg"
              title="Edit Calibration"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Collapsible Weekly MEV Breakdown */}
        <div className="border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              setShowMevMatrix((v) => !v);
            }}
            className="w-full flex items-center justify-between text-xs font-mono text-slate-300 hover:text-white"
          >
            <span>Weekly MEV Volume Breakdown</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showMevMatrix ? 'rotate-180' : ''}`}
            />
          </button>

          {showMevMatrix && (
            <div className="grid grid-cols-2 gap-2 mt-3">
              {MUSCLE_ORDER.map((muscle) => {
                const sets = plan.weeklyMuscleVolume[muscle] ?? 0;
                const pct = Math.min(
                  100,
                  Math.round((sets / Math.max(10, protocol.mevSetsPerWeek)) * 100)
                );
                return (
                  <div key={muscle} className="bg-black/35 rounded-lg px-3 py-2">
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span className="text-slate-300">{muscle}</span>
                      <span style={{ color: 'var(--sys-accent)' }}>{sets} sets</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          background:
                            'linear-gradient(90deg, var(--sys-accent), var(--sys-secondary))',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </HudFrame>

      {/* Day Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {plan.days.map((day) => {
          const active = day.dayNumber === activeDay?.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                setSelectedDayNum(day.dayNumber);
              }}
              style={
                active
                  ? {
                      borderColor: 'var(--sys-accent)',
                      backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
                    }
                  : undefined
              }
              className={`min-w-[130px] flex-1 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                active ? '' : 'border-white/10 bg-black/30 opacity-75 hover:opacity-100'
              }`}
            >
              <div
                className="font-mono text-[10px]"
                style={{ color: active ? 'var(--sys-accent)' : '#94A3B8' }}
              >
                DAY {day.dayNumber} · {day.totalSets} SETS
              </div>
              <div className="font-display text-xs font-bold text-white truncate mt-0.5">
                {day.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Exercises */}
      {activeDay && (
        <HudFrame className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.18em] uppercase"
                style={{ color: 'var(--sys-accent)' }}
              >
                {activeDay.dayCode} · {activeDay.focusLabel}
              </div>
              <h2 className="font-display text-base font-bold text-white mt-0.5">
                {activeDay.title}
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {activeDay.exercises.length} exercises
            </span>
          </div>

          <div className="space-y-3">
            {activeDay.exercises.map((ex) => {
              const media = getExerciseMedia(ex.id, ex.mediaKey);
              const expanded = expandedExId === ex.id;
              return (
                <div
                  key={ex.id}
                  className="bg-black/35 border border-white/10 rounded-xl p-3.5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {media && (
                      <button
                        type="button"
                        onClick={() => {
                          feedbackEngine.playSelect();
                          setDemoModal({ name: ex.name, media });
                        }}
                        title="Watch form video"
                        className="relative w-14 h-14 rounded-lg overflow-hidden border border-white/15 bg-black shrink-0"
                      >
                        <img
                          src={media.imageUrl}
                          alt={ex.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-0 bg-black/35 flex items-center justify-center">
                          <Play
                            className="w-4 h-4"
                            style={{ color: 'var(--sys-accent)' }}
                          />
                        </span>
                      </button>
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-sm font-bold text-white truncate">
                        {ex.name}
                      </h3>
                      <div className="font-mono text-[11px] text-slate-400 truncate mt-0.5">
                        {ex.equipmentLabel} · {ex.primaryMuscles.slice(0, 2).join(' / ')}
                      </div>
                      <div
                        className="font-mono text-xs font-bold mt-1"
                        style={{ color: 'var(--sys-accent)' }}
                      >
                        {ex.sets} × {ex.repRange} · RIR {ex.targetRir}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        feedbackEngine.playClick();
                        setExpandedExId(expanded ? null : ex.id);
                      }}
                      aria-label="Toggle exercise details"
                      className="p-2 rounded-lg border border-white/10 text-slate-400 hover:text-white shrink-0"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  {expanded && (
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5 text-xs text-slate-300">
                      <p>{ex.formCue}</p>
                      <p className="font-mono text-[11px]" style={{ color: 'var(--sys-accent)' }}>
                        Overload: {ex.progressionRule}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <SystemBracketButton
            type="button"
            onClick={() => startDungeonDay(activeDay.dayNumber)}
          >
            <Swords className="w-4 h-4" />
            <span>START DAY {activeDay.dayNumber} WORKOUT</span>
            <ChevronRight className="w-4 h-4" />
          </SystemBracketButton>
        </HudFrame>
      )}

      {demoModal && (
        <ExerciseDemoModal
          exerciseName={demoModal.name}
          media={demoModal.media}
          onClose={() => setDemoModal(null)}
        />
      )}

      <ExerciseArchiveModal isOpen={archiveOpen} onClose={() => setArchiveOpen(false)} />
    </motion.div>
  );
}
