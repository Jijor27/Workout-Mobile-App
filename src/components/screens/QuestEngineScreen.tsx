import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ChevronRight,
  Clock,
  Database,
  Dumbbell,
  Flame,
  Play,
  SlidersHorizontal,
  Swords,
  Target,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ExerciseMediaMeta, getExerciseMedia } from '../../data/exerciseMedia';
import { MuscleGroup } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { ExerciseArchiveModal } from '../ExerciseArchiveModal';
import { ExerciseDemoModal } from '../ExerciseDemoModal';
import {
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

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

  const activeDay =
    plan.days.find((d) => d.dayNumber === selectedDayNum) ?? plan.days[0];
  const { protocol, calibrationSnapshot } = plan;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="pt-4 pb-6 space-y-4"
    >
      {/* Top Quest Architecture Card */}
      <HudFrame showCrest variant="cyan" className="p-4 sm:p-5 pt-7">
        <div className="flex items-start justify-between gap-3 border-b border-[#00F0FF]/25 pb-3.5 mb-4">
          <div className="flex items-start gap-2.5 min-w-0">
            <SystemExclamationBadge variant="cyan" shape="square" />
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                QUEST ENGINE // {calibrationSnapshot.environment === 'home' ? 'HOME PRIORITY' : 'GYM PROTOCOL'}
              </div>
              <h1 className="font-display text-base sm:text-lg font-extrabold text-white tracking-wider truncate">
                {plan.splitName.toUpperCase()}
              </h1>
              <p className="text-xs text-slate-400 font-hud">
                {protocol.splitSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playClick();
                setArchiveOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-mono border border-[#8A2BE2]/60 bg-[#191033] text-[#E9D5FF] hover:border-[#8A2BE2] rounded-[2px] transition-colors"
            >
              <Database className="w-3 h-3" />
              ARCHIVE
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('calibration')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-mono border border-[#00F0FF]/45 bg-[#05070D]/80 text-[#00F0FF] hover:bg-[#00F0FF]/15 rounded-[2px] transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3" />
              EDIT
            </button>
          </div>
        </div>

        {/* Scientific Summary Pill */}
        <div className="bg-[#121832]/90 border border-[#00F0FF]/50 rounded-[3px] p-3 mb-4">
          <div className="font-mono text-xs font-bold text-[#00F0FF] text-center">
            {protocol.summaryLine}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-1.5 text-[11px] font-mono text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#00F0FF]" />
              {calibrationSnapshot.daysPerWeek} DAYS/WK
            </span>
            <span className="text-[#223456]">|</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#00F0FF]" />
              {calibrationSnapshot.durationMin} MIN/GATE
            </span>
            <span className="text-[#223456]">|</span>
            <span className="inline-flex items-center gap-1 text-[#C084FC]">
              <Target className="w-3.5 h-3.5" />
              RPE {protocol.rpeRange}
            </span>
          </div>
        </div>

        {/* Weekly MEV Volume Distribution */}
        <div>
          <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.16em] text-slate-400 uppercase mb-2">
            <span>WEEKLY MEV VOLUME TARGET (~10–14 SETS)</span>
            <span className="text-[#00F0FF]">TARGET: {protocol.mevSetsPerWeek} SETS</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MUSCLE_ORDER.map((muscle) => {
              const sets = plan.weeklyMuscleVolume[muscle] ?? 0;
              const pct = Math.min(100, Math.round((sets / Math.max(10, protocol.mevSetsPerWeek)) * 100));
              const inSweetSpot = sets >= 8;
              return (
                <div
                  key={muscle}
                  className="bg-[#05070D]/80 border border-[#223456] rounded-[3px] px-2.5 py-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-300">{muscle}</span>
                    <span className={inSweetSpot ? 'text-[#00F0FF] font-bold' : 'text-slate-400'}>
                      {sets}s
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#0F1326] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#1E6BFF] to-[#00F0FF] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </HudFrame>

      {/* Split Day Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
              className={`p-2.5 rounded-[3px] border text-left transition-all ${
                active
                  ? 'border-[#00F0FF] bg-[#121832] shadow-[0_0_16px_rgba(0,240,255,0.34)]'
                  : 'border-[#223456] bg-[#0B0E1B]/85 hover:border-[#00F0FF]/45'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className={active ? 'text-[#00F0FF] font-bold' : 'text-[#5B77A3]'}>
                  DAY {day.dayNumber}
                </span>
                <span className="text-slate-400">{day.totalSets} SETS</span>
              </div>
              <div
                className={`font-display text-xs font-bold mt-0.5 truncate ${
                  active ? 'text-white' : 'text-slate-300'
                }`}
              >
                {day.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Exercises */}
      {activeDay && (
        <HudFrame variant="cyan" className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#00F0FF]/20 pb-3 mb-4">
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                [{activeDay.dayCode}] // {activeDay.focusLabel}
              </div>
              <h2 className="font-display text-lg font-bold text-white">
                {activeDay.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
              <span className="px-2 py-1 bg-[#05070D] border border-[#223456] rounded-[2px]">
                {activeDay.exercises.length} MOVEMENTS
              </span>
              <span className="px-2 py-1 bg-[#05070D] border border-[#00F0FF]/40 text-[#00F0FF] rounded-[2px]">
                {activeDay.totalSets} SETS
              </span>
            </div>
          </div>

          <div className="space-y-3 mb-5">
            {activeDay.exercises.map((ex, index) => {
              const media = getExerciseMedia(ex.id);
              return (
                <div
                  key={ex.id}
                  className="bg-[#05070D]/80 border border-[#223456] hover:border-[#00F0FF]/45 rounded-[3px] p-3.5 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      {media && (
                        <button
                          type="button"
                          onClick={() => {
                            feedbackEngine.playSelect();
                            setDemoModal({ name: ex.name, media });
                          }}
                          title="Watch exercise demonstration video"
                          className="relative w-14 h-14 rounded-[3px] overflow-hidden border border-[#00F0FF]/45 bg-[#0B0E1B] shrink-0 group"
                        >
                          <img
                            src={media.imageUrl}
                            alt={ex.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute inset-0 bg-[#05070D]/35 flex items-center justify-center">
                            <span className="w-6 h-6 rounded-full bg-[#05070D]/85 border border-[#00F0FF] flex items-center justify-center shadow-[0_0_8px_rgba(0,240,255,0.65)]">
                              <Play className="w-3 h-3 text-[#00F0FF] ml-0.5" />
                            </span>
                          </span>
                        </button>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-[#00F0FF]">
                            0{index + 1}
                          </span>
                          <h3 className="font-display text-sm font-bold text-white">
                            {ex.name}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="px-1.5 py-0.5 text-[10px] font-mono border border-[#00F0FF]/35 bg-[#0F1326] text-[#00F0FF] rounded-[2px]">
                            {ex.equipmentLabel}
                          </span>
                          <span className="px-1.5 py-0.5 text-[10px] font-mono border border-[#8A2BE2]/45 bg-[#191033] text-[#D8B4FE] rounded-[2px]">
                            {ex.primaryMuscles.join(' / ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono shrink-0">
                      <div className="text-sm font-extrabold text-white">
                        {ex.sets} × {ex.repRange}
                      </div>
                      <div className="text-[10px] text-[#00F0FF]">
                        RIR {ex.targetRir} • {ex.restSeconds}s REST
                      </div>
                      {media && (
                        <button
                          type="button"
                          onClick={() => {
                            feedbackEngine.playSelect();
                            setDemoModal({ name: ex.name, media });
                          }}
                          className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono border border-[#00F0FF]/45 bg-[#00F0FF]/10 text-[#00F0FF] rounded-[2px]"
                        >
                          <Play className="w-2.5 h-2.5" /> VIDEO
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#223456]/70 space-y-1 text-xs">
                    <p className="text-slate-300 flex items-start gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-[#00F0FF] shrink-0 mt-0.5" />
                      <span>{ex.formCue}</span>
                    </p>
                    <p className="text-[#C084FC] font-mono text-[11px] flex items-start gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>Overload: {ex.progressionRule}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <SystemBracketButton
            type="button"
            onClick={() => startDungeonDay(activeDay.dayNumber)}
          >
            <Swords className="w-4 h-4 text-[#00F0FF]" />
            <span>ENTER ACTIVE DUNGEON — DAY {activeDay.dayNumber}</span>
            <ChevronRight className="w-4 h-4 text-[#00F0FF]" />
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

      <ExerciseArchiveModal
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
      />
    </motion.div>
  );
}
