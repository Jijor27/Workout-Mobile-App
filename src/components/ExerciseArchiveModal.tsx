import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Database,
  Play,
  PlusCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import {
  AdaptedDatasetExercise,
  DATASET_COUNTS,
  DATASET_EQUIPMENT_FILTERS,
  DATASET_MUSCLE_FILTERS,
  filterAndSortArchiveExercises,
  getHomeFilterMode,
  resolveDemoMediaForDatasetExercise,
} from '../data/exerciseDatasetAdapter';
import { ExerciseMediaMeta } from '../data/exerciseMedia';
import { DatasetEquipment, DatasetMuscleGroup } from '../types/system';
import { feedbackEngine } from '../utils/feedback';
import { ExerciseDemoModal } from './ExerciseDemoModal';
import { HudFrame, SystemExclamationBadge } from './HudPrimitives';

export function ExerciseArchiveModal({
  isOpen,
  onClose,
  onSelectDatasetExercise,
  mode = 'add',
  initialMuscle = 'All',
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelectDatasetExercise?: (exercise: AdaptedDatasetExercise) => void;
  mode?: 'add' | 'swap';
  initialMuscle?: 'All' | DatasetMuscleGroup;
}) {
  const { state } = useSystem();
  const activeMode = getHomeFilterMode(state.calibration);
  const isHomeCalibrated = activeMode !== 'gym_all';

  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | DatasetMuscleGroup>(initialMuscle);
  const [equipmentFilter, setEquipmentFilter] = useState<'All' | DatasetEquipment>('All');
  const [showAllGymExercises, setShowAllGymExercises] = useState(!isHomeCalibrated);
  const [selectedDemo, setSelectedDemo] = useState<{
    name: string;
    media: ExerciseMediaMeta;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMuscleFilter(initialMuscle);
    setShowAllGymExercises(!isHomeCalibrated);
    if (activeMode === 'no_equipment') {
      setEquipmentFilter('Bodyweight');
    } else if (activeMode === 'dumbbell_only') {
      setEquipmentFilter('Dumbbell');
    } else {
      setEquipmentFilter('All');
    }
  }, [isOpen, initialMuscle, activeMode, isHomeCalibrated]);

  const visibleEquipmentChips = useMemo(() => {
    if (!showAllGymExercises && isHomeCalibrated) {
      return DATASET_EQUIPMENT_FILTERS.filter(
        (eq) => eq === 'All' || eq === 'Bodyweight' || eq === 'Dumbbell'
      );
    }
    return DATASET_EQUIPMENT_FILTERS;
  }, [showAllGymExercises, isHomeCalibrated]);

  const { direct, secondaryFallbacks } = useMemo(
    () =>
      filterAndSortArchiveExercises({
        search: query,
        muscle: muscleFilter,
        equipment: equipmentFilter,
        activeMode,
        includeGymExercises: showAllGymExercises || !isHomeCalibrated,
      }),
    [query, muscleFilter, equipmentFilter, activeMode, showAllGymExercises, isHomeCalibrated]
  );

  if (!isOpen) return null;

  function handleToggleShowAllGym() {
    feedbackEngine.playSelect();
    const nextShowGym = !showAllGymExercises;
    setShowAllGymExercises(nextShowGym);
    if (!nextShowGym && isHomeCalibrated) {
      if (activeMode === 'no_equipment') {
        setEquipmentFilter('Bodyweight');
      } else if (activeMode === 'dumbbell_only') {
        setEquipmentFilter('Dumbbell');
      } else if (
        equipmentFilter !== 'Bodyweight' &&
        equipmentFilter !== 'Dumbbell'
      ) {
        setEquipmentFilter('All');
      }
    }
  }

  function renderRow(ex: AdaptedDatasetExercise, isFallback = false) {
    const media = resolveDemoMediaForDatasetExercise(ex);
    return (
      <div
        key={`${ex.id}-${isFallback ? 'fb' : 'dir'}`}
        className="p-3 bg-[#05070D]/85 border border-cyan-500/20 hover:border-[#00F0FF]/55 rounded-xl flex items-center justify-between gap-2.5"
      >
        <button
          type="button"
          onClick={() => {
            feedbackEngine.playSelect();
            setSelectedDemo({ name: ex.name, media });
          }}
          className="flex items-center gap-3 text-left min-w-0 flex-1"
        >
          <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#00F0FF]/35 bg-[#0B1120] shrink-0 flex items-center justify-center">
            {media.imageUrl ? (
              <img
                src={media.imageUrl}
                alt={ex.name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            ) : (
              <Sparkles className="w-4 h-4 text-[#00F0FF]" />
            )}
            <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-[#05070D]/90 flex items-center justify-center">
              <Play className="w-2.5 h-2.5 text-[#00F0FF]" />
            </span>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold border ${
                  ex.isHomeCompatible
                    ? 'border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#00F0FF]'
                    : 'border-slate-500/40 bg-slate-800/80 text-slate-300'
                }`}
              >
                {ex.isHomeCompatible ? '[HOME]' : '[GYM]'}
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                {ex.equipment} · {ex.movement_type}
              </span>
            </div>

            <div className="font-display text-xs font-bold text-white truncate">
              {ex.name}
            </div>

            <div className="flex flex-wrap gap-1">
              <span className="px-1.5 py-0.5 rounded bg-[#00F0FF]/10 border border-[#00F0FF]/25 font-mono text-[9px] text-[#00F0FF]">
                {ex.primary_muscle}
              </span>
              {ex.secondary_muscles.slice(0, 2).map((sec) => (
                <span
                  key={sec}
                  className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 font-mono text-[9px] text-slate-400"
                >
                  {sec}
                </span>
              ))}
              {isFallback && (
                <span className="px-1.5 py-0.5 rounded bg-[#8A2BE2]/20 border border-[#8A2BE2]/40 font-mono text-[9px] text-[#D8B4FE]">
                  Secondary Synergy
                </span>
              )}
            </div>
          </div>
        </button>

        {onSelectDatasetExercise && (
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSetHit();
              onSelectDatasetExercise(ex);
            }}
            className="min-h-[48px] px-3 rounded-xl border border-[#8A2BE2]/65 bg-[#8A2BE2]/20 hover:bg-[#8A2BE2]/35 text-[#E9D5FF] font-mono text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
          >
            {mode === 'swap' ? (
              <>
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>SWAP</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-3.5 h-3.5" />
                <span>ADD</span>
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#05070D]/90 backdrop-blur-md p-2 sm:p-4"
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[90vh] flex flex-col"
        >
          <HudFrame showCrest ornate variant="cyan" className="p-4 sm:p-5 pt-7 flex flex-col max-h-[88vh] space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 border-b border-[#00F0FF]/25 pb-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <SystemExclamationBadge variant="cyan" shape="square" />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                    {showAllGymExercises
                      ? `${DATASET_COUNTS.total}-EXERCISE DB // ALL`
                      : `HOME ALLOWLIST // ${activeMode.replace('_', ' ').toUpperCase()}`}
                  </div>
                  <h2 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                    {mode === 'swap' ? 'SWAP MOVEMENT ARCHIVE' : 'EXERCISE ARCHIVE'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  onClose();
                }}
                aria-label="Close archive"
                className="min-w-[48px] min-h-[48px] flex items-center justify-center border border-white/15 hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-xl shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Optional Toggle when user is in Home Mode */}
            {isHomeCalibrated && (
              <button
                type="button"
                onClick={handleToggleShowAllGym}
                className={`w-full min-h-[44px] px-3.5 rounded-xl border flex items-center justify-between font-mono text-xs transition-all ${
                  showAllGymExercises
                    ? 'border-[#8A2BE2] bg-[#8A2BE2]/20 text-white'
                    : 'border-cyan-500/25 bg-[#05070D]/80 text-slate-300'
                }`}
              >
                <span>Show All Gym Exercises</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    showAllGymExercises
                      ? 'bg-[#8A2BE2] text-white'
                      : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {showAllGymExercises ? 'ON (80)' : 'OFF (HOME ONLY)'}
                </span>
              </button>
            )}

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#00F0FF]/70 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search push-ups, chin-ups, dumbbell..."
                className="w-full min-h-[48px] bg-[#05070D] border border-cyan-500/25 focus:border-[#00F0FF] pl-9 pr-3 text-xs font-mono text-white rounded-xl focus:outline-none"
              />
            </div>

            {/* Primary Muscle Filter Pills */}
            <div className="space-y-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {DATASET_MUSCLE_FILTERS.map((m) => {
                  const active = muscleFilter === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setMuscleFilter(m);
                      }}
                      className={`min-h-[40px] px-3 rounded-xl border shrink-0 font-mono text-[11px] font-bold transition-all ${
                        active
                          ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-white'
                          : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>

              {/* Equipment Filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {visibleEquipmentChips.map((eq) => {
                  const active = equipmentFilter === eq;
                  const isHomeEq = eq === 'Bodyweight' || eq === 'Dumbbell';
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setEquipmentFilter(eq);
                      }}
                      className={`min-h-[40px] px-3 rounded-xl border shrink-0 font-mono text-[10px] font-bold transition-all ${
                        active
                          ? 'border-[#8A2BE2] bg-[#8A2BE2]/25 text-white'
                          : isHomeEq
                          ? 'border-[#00F0FF]/30 bg-[#00F0FF]/5 text-[#00F0FF]'
                          : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                      }`}
                    >
                      {eq}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Count Banner */}
            <div className="flex items-center justify-between px-1 font-mono text-[10px] text-slate-400">
              <span>
                SHOWING {direct.length} {showAllGymExercises ? 'EXERCISES' : 'HOME EXERCISES'}
              </span>
              <span>{equipmentFilter}</span>
            </div>

            {/* Scrollable Results List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {direct.map((ex) => renderRow(ex, false))}

              {direct.length === 0 && secondaryFallbacks.length > 0 && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl border border-[#8A2BE2]/40 bg-[#8A2BE2]/12 font-mono text-[11px] text-[#D8B4FE]">
                    No direct {equipmentFilter} {muscleFilter} exercises — showing
                    secondary-muscle matches within your active pool:
                  </div>
                  {secondaryFallbacks.map((ex) => renderRow(ex, true))}
                </div>
              )}

              {direct.length === 0 && secondaryFallbacks.length === 0 && (
                <div className="py-8 text-center font-mono text-xs text-slate-400">
                  <Database className="w-5 h-5 mx-auto mb-1.5 text-slate-500" />
                  No exercises matched that filter combination.
                </div>
              )}
            </div>
          </HudFrame>
        </motion.div>
      </div>

      {selectedDemo && (
        <ExerciseDemoModal
          exerciseName={selectedDemo.name}
          media={selectedDemo.media}
          onClose={() => setSelectedDemo(null)}
        />
      )}
    </>
  );
}
