import { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Flame, Info, Minus, Plus, RotateCcw, Scale } from 'lucide-react';
import {
  ALL_MUSCLE_GROUPS,
  computeMacroTargets,
} from '../../data/fitnessMetrics';
import { useSystem } from '../../context/SystemContext';
import { MuscleGroup, RecoveryLevel } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { BottomSheet, HudFrame } from '../HudPrimitives';

function getRecoveryColor(level: RecoveryLevel): string {
  if (level === 'fatigued') return '#FF2E63';
  if (level === 'stimulated') return '#8A2BE2';
  return '#00F0FF';
}

function getRecoveryLabel(level: RecoveryLevel): string {
  if (level === 'fatigued') return 'Fatigued';
  if (level === 'stimulated') return 'Stimulated';
  return 'Ready';
}

function MacroRing({
  label,
  current,
  target,
  unit,
  color,
}: {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, current / Math.max(1, target));
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="flex flex-col items-center p-3 rounded-xl border border-white/10 bg-[#05070D]/70">
      <div className="relative w-24 h-24 flex items-center justify-center">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.45 }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-sm font-extrabold text-white">
            {current}
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            / {target}
            {unit}
          </span>
        </div>
      </div>
      <div className="font-display text-[11px] font-bold tracking-wider text-slate-200 mt-2 uppercase">
        {label}
      </div>
    </div>
  );
}

export function RecoveryLabScreen() {
  const {
    state,
    updateCalibration,
    logMacroIntake,
    resetMacroCheckIn,
  } = useSystem();

  const [bodyView, setBodyView] = useState<'front' | 'back'>('front');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup>('Chest');
  const [showMacroSheet, setShowMacroSheet] = useState(false);

  const cal = state.calibration;
  const targets = computeMacroTargets(cal);
  const recovery = state.muscleRecovery;
  const selectedEntry = recovery[selectedMuscle];

  function renderMuscleRegion(
    muscle: MuscleGroup,
    d: string
  ) {
    const entry = recovery[muscle];
    const fill = getRecoveryColor(entry?.level ?? 'ready');
    const isSelected = selectedMuscle === muscle;
    return (
      <path
        key={`${muscle}-${d.slice(0, 12)}`}
        d={d}
        onClick={() => {
          feedbackEngine.playSelect();
          setSelectedMuscle(muscle);
        }}
        fill={fill}
        fillOpacity={isSelected ? 0.85 : 0.45}
        stroke={isSelected ? '#FFFFFF' : fill}
        strokeWidth={isSelected ? 2 : 1.2}
        className="cursor-pointer transition-all"
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 py-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
            BIOMETRICS & RECOVERY
          </div>
          <h1 className="font-display text-lg font-black text-white">
            RECOVERY LAB
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            feedbackEngine.playClick();
            setShowMacroSheet(true);
          }}
          aria-label="Macro and heatmap info"
          className="min-w-[48px] min-h-[48px] rounded-xl border border-white/10 bg-[#0B1120]/90 flex items-center justify-center text-slate-300 hover:text-white"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Live Weight & Height Steppers */}
      <HudFrame className="p-4 space-y-3">
        <div className="font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#00F0FF]" />
          <span>LIVE BIOMETRICS</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 space-y-2">
            <div className="font-mono text-[10px] text-slate-400 text-center">WEIGHT</div>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  updateCalibration({
                    weightKg: Math.max(40, Number((cal.weightKg - 0.5).toFixed(1))),
                  });
                }}
                aria-label="Decrease weight"
                className="min-w-[40px] min-h-[48px] rounded-lg border border-white/10 flex items-center justify-center text-slate-300"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-sm font-bold text-white">
                {cal.weightKg.toFixed(1)}kg
              </span>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  updateCalibration({
                    weightKg: Math.min(180, Number((cal.weightKg + 0.5).toFixed(1))),
                  });
                }}
                aria-label="Increase weight"
                className="min-w-[40px] min-h-[48px] rounded-lg border border-white/10 flex items-center justify-center text-slate-300"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-white/10 bg-black/40 space-y-2">
            <div className="font-mono text-[10px] text-slate-400 text-center">HEIGHT</div>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  updateCalibration({ heightCm: Math.max(135, cal.heightCm - 1) });
                }}
                aria-label="Decrease height"
                className="min-w-[40px] min-h-[48px] rounded-lg border border-white/10 flex items-center justify-center text-slate-300"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-sm font-bold text-white">
                {cal.heightCm}cm
              </span>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  updateCalibration({ heightCm: Math.min(220, cal.heightCm + 1) });
                }}
                aria-label="Increase height"
                className="min-w-[40px] min-h-[48px] rounded-lg border border-white/10 flex items-center justify-center text-slate-300"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </HudFrame>

      {/* Daily Protein & Calorie Macro Rings */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <Flame className="w-4 h-4 text-[#00F0FF]" />
            <span>DAILY FUEL TARGETS</span>
          </div>

          <button
            type="button"
            onClick={resetMacroCheckIn}
            aria-label="Reset today macros"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/10 bg-black/40 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MacroRing
            label="PROTEIN"
            current={state.macroCheckIn.proteinLoggedGrams}
            target={targets.proteinGrams}
            unit="g"
            color="#00F0FF"
          />
          <MacroRing
            label="CALORIES"
            current={state.macroCheckIn.caloriesLogged}
            target={targets.calories}
            unit=""
            color="#8A2BE2"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => logMacroIntake({ proteinGrams: 25, calories: 160 })}
            className="min-h-[48px] px-3 rounded-xl border border-[#00F0FF]/35 bg-[#00F0FF]/10 text-[#00F0FF] font-mono text-xs font-bold"
          >
            +25g PROTEIN
          </button>
          <button
            type="button"
            onClick={() => logMacroIntake({ calories: 450, proteinGrams: 15 })}
            className="min-h-[48px] px-3 rounded-xl border border-[#8A2BE2]/40 bg-[#8A2BE2]/15 text-[#D8B4FE] font-mono text-xs font-bold"
          >
            +450 KCAL MEAL
          </button>
        </div>
      </HudFrame>

      {/* SVG Front / Back Muscle Recovery Heatmap */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <Activity className="w-4 h-4 text-[#00F0FF]" />
            <span>MUSCLE HEATMAP</span>
          </div>

          <div className="flex gap-1.5">
            {(['front', 'back'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  setBodyView(view);
                }}
                className={`min-h-[48px] px-3.5 rounded-xl border font-mono text-xs font-bold uppercase ${
                  bodyView === view
                    ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white'
                    : 'border-white/10 bg-black/40 text-slate-400'
                }`}
              >
                {view}
              </button>
            ))}
          </div>
        </div>

        {/* Anatomical Silhouette */}
        <div className="flex flex-col items-center bg-[#05070D]/75 border border-white/10 rounded-2xl py-4">
          <svg
            viewBox="0 0 220 295"
            className="w-48 h-64"
            aria-label={`Muscle recovery ${bodyView} view`}
          >
            {/* Head & Neck Outline */}
            <circle
              cx="110"
              cy="28"
              r="18"
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
            />
            <rect
              x="101"
              y="46"
              width="18"
              height="12"
              rx="4"
              fill="rgba(255,255,255,0.04)"
            />

            {bodyView === 'front' ? (
              <>
                {/* Shoulders */}
                {renderMuscleRegion('Shoulders', 'M52,66 Q65,54 78,64 L74,88 L50,86 Z')}
                {renderMuscleRegion('Shoulders', 'M168,66 Q155,54 142,64 L146,88 L170,86 Z')}
                {/* Chest */}
                {renderMuscleRegion('Chest', 'M78,64 L108,68 L108,98 L76,94 Z')}
                {renderMuscleRegion('Chest', 'M142,64 L112,68 L112,98 L144,94 Z')}
                {/* Core */}
                {renderMuscleRegion('Core', 'M86,102 L134,102 L129,156 L91,156 Z')}
                {/* Arms */}
                {renderMuscleRegion('Arms', 'M48,90 L69,92 L62,150 L40,146 Z')}
                {renderMuscleRegion('Arms', 'M172,90 L151,92 L158,150 L180,146 Z')}
                {/* Quads */}
                {renderMuscleRegion('Quads', 'M78,164 L107,164 L104,238 L76,232 Z')}
                {renderMuscleRegion('Quads', 'M142,164 L113,164 L116,238 L144,232 Z')}
                {/* Lower legs outline */}
                <path
                  d="M78,242 L102,242 L98,284 L82,284 Z M142,242 L118,242 L122,284 L138,284 Z"
                  fill="rgba(255,255,255,0.05)"
                  stroke="rgba(255,255,255,0.2)"
                />
              </>
            ) : (
              <>
                {/* Rear Delts / Shoulders */}
                {renderMuscleRegion('Shoulders', 'M52,66 Q65,54 78,64 L74,88 L50,86 Z')}
                {renderMuscleRegion('Shoulders', 'M168,66 Q155,54 142,64 L146,88 L170,86 Z')}
                {/* Back (Lats & Traps) */}
                {renderMuscleRegion('Back', 'M80,58 L140,58 L134,132 L86,132 Z')}
                {/* Arms (Triceps) */}
                {renderMuscleRegion('Arms', 'M48,90 L69,92 L62,150 L40,146 Z')}
                {renderMuscleRegion('Arms', 'M172,90 L151,92 L158,150 L180,146 Z')}
                {/* Glutes & Hamstrings */}
                {renderMuscleRegion('Hamstrings', 'M80,140 L108,140 L105,232 L78,228 Z')}
                {renderMuscleRegion('Hamstrings', 'M140,140 L112,140 L115,232 L142,228 Z')}
                {/* Calves outline */}
                <path
                  d="M78,238 L102,238 L98,284 L82,284 Z M142,238 L118,238 L122,284 L138,284 Z"
                  fill="rgba(255,255,255,0.05)"
                  stroke="rgba(255,255,255,0.2)"
                />
              </>
            )}
          </svg>

          {/* 3-State Color Legend */}
          <div className="flex items-center justify-center gap-4 pt-3 font-mono text-[10px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" /> Ready
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8A2BE2]" /> Stimulated
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF2E63]" /> Fatigued
            </span>
          </div>
        </div>

        {/* Selected Muscle Status + Quick Chips */}
        <div className="p-3.5 rounded-xl border border-white/10 bg-black/40 flex items-center justify-between gap-2">
          <div>
            <div className="font-display text-xs font-extrabold text-white">
              {selectedMuscle.toUpperCase()}
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              {selectedEntry?.setsLast7Days ?? 0} sets logged (7d)
            </div>
          </div>

          <span
            className="px-3 py-1 rounded-full font-mono text-[11px] font-bold border"
            style={{
              color: getRecoveryColor(selectedEntry?.level ?? 'ready'),
              borderColor: getRecoveryColor(selectedEntry?.level ?? 'ready'),
              backgroundColor: 'rgba(5,7,13,0.8)',
            }}
          >
            {getRecoveryLabel(selectedEntry?.level ?? 'ready')}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_MUSCLE_GROUPS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                setSelectedMuscle(m);
                if (m === 'Back' || m === 'Hamstrings') setBodyView('back');
                if (m === 'Chest' || m === 'Core' || m === 'Quads') setBodyView('front');
              }}
              className={`min-h-[40px] px-3 rounded-xl border font-mono text-[11px] transition-all ${
                selectedMuscle === m
                  ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white'
                  : 'border-white/10 bg-black/40 text-slate-400'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </HudFrame>

      <BottomSheet
        isOpen={showMacroSheet}
        onClose={() => setShowMacroSheet(false)}
        eyebrow="RECOVERY SCIENCE"
        title="Macros & Muscle Heatmap"
      >
        <p className="font-mono text-xs text-slate-300 leading-relaxed">
          Daily protein & calorie goals scale automatically from your weight, height,
          frequency, and training goal ({cal.interest.replace('_', ' ')}). Clearing
          dungeons marks primary muscles Stimulated or Fatigued (4+ direct sets) and
          recovers automatically over 48 hours.
        </p>
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
            <div className="font-mono text-[10px] text-slate-400">CARBS</div>
            <div className="font-mono text-sm font-bold text-white">{targets.carbsGrams}g</div>
          </div>
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
            <div className="font-mono text-[10px] text-slate-400">FATS</div>
            <div className="font-mono text-sm font-bold text-white">{targets.fatsGrams}g</div>
          </div>
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
            <div className="font-mono text-[10px] text-slate-400">EST. BMR</div>
            <div className="font-mono text-sm font-bold text-white">{targets.bmr}</div>
          </div>
        </div>
      </BottomSheet>
    </motion.div>
  );
}
