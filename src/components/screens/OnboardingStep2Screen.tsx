import { ArrowLeft, Calendar, Clock, Minus, Plus, Ruler, Scale } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSystem } from '../../context/SystemContext';
import { SessionDurationMin, TrainingDaysPerWeek } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { HudFrame, SystemBracketButton } from '../HudPrimitives';

const DAYS_OPTIONS: TrainingDaysPerWeek[] = [2, 3, 4, 5, 6];
const DURATION_OPTIONS: SessionDurationMin[] = [30, 45, 60, 90];

export function OnboardingStep2Screen() {
  const {
    state,
    updateCalibration,
    setActiveScreen,
    completeOnboardingStep2,
  } = useSystem();
  const cal = state.calibration;

  const displayWeight =
    cal.weightUnit === 'KG'
      ? cal.weightKg.toFixed(1)
      : Math.round(cal.weightKg * 2.20462).toString();

  const displayHeight =
    cal.heightUnit === 'CM'
      ? `${cal.heightCm}`
      : `${Math.floor(cal.heightCm / 2.54 / 12)}'${Math.round((cal.heightCm / 2.54) % 12)}"`;

  function stepWeight(deltaKg: number) {
    feedbackEngine.playClick();
    const next = Math.min(180, Math.max(40, Number((cal.weightKg + deltaKg).toFixed(1))));
    updateCalibration({ weightKg: next });
  }

  function stepHeight(deltaCm: number) {
    feedbackEngine.playClick();
    const next = Math.min(220, Math.max(135, Math.round(cal.heightCm + deltaCm)));
    updateCalibration({ heightCm: next });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-6 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveScreen('onboarding_1')}
            className="min-h-[48px] -ml-2 px-2 inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
              STEP 2 OF 2
            </span>
            <div className="flex gap-1.5">
              <span className="w-6 h-1.5 rounded-full bg-[#00F0FF]/40" />
              <span className="w-6 h-1.5 rounded-full bg-[#00F0FF]" />
            </div>
          </div>
        </div>

        <h1 className="font-display text-2xl font-black text-white tracking-wide">
          BIOMETRICS & SCHEDULE
        </h1>
        <p className="font-mono text-xs text-slate-400">
          Powers your daily protein target and optimal MEV split.
        </p>
      </div>

      {/* Weight Card */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300 font-display text-xs font-bold tracking-[0.16em] uppercase">
            <Scale className="w-4 h-4 text-[#00F0FF]" />
            <span>WEIGHT</span>
          </div>
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              updateCalibration({ weightUnit: cal.weightUnit === 'KG' ? 'LBS' : 'KG' });
            }}
            className="min-h-[48px] px-3.5 rounded-xl border border-cyan-500/25 bg-black/40 font-mono text-xs font-bold text-[#00F0FF]"
          >
            {cal.weightUnit}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => stepWeight(-0.5)}
            aria-label="Decrease weight"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/15 bg-black/40 flex items-center justify-center text-slate-200 hover:border-[#00F0FF]"
          >
            <Minus className="w-5 h-5" />
          </button>

          <div className="text-center">
            <span className="font-mono text-3xl font-extrabold text-white">
              {displayWeight}
            </span>
            <span className="font-mono text-xs text-slate-400 ml-1.5">
              {cal.weightUnit}
            </span>
          </div>

          <button
            type="button"
            onClick={() => stepWeight(0.5)}
            aria-label="Increase weight"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/15 bg-black/40 flex items-center justify-center text-slate-200 hover:border-[#00F0FF]"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <input
          type="range"
          min={45}
          max={140}
          step={0.5}
          value={cal.weightKg}
          onChange={(e) => updateCalibration({ weightKg: Number(e.target.value) })}
          className="w-full accent-[#00F0FF] h-2 bg-white/10 rounded-lg cursor-pointer"
        />
      </HudFrame>

      {/* Height Card */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300 font-display text-xs font-bold tracking-[0.16em] uppercase">
            <Ruler className="w-4 h-4 text-[#00F0FF]" />
            <span>HEIGHT</span>
          </div>
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              updateCalibration({ heightUnit: cal.heightUnit === 'CM' ? 'IN' : 'CM' });
            }}
            className="min-h-[48px] px-3.5 rounded-xl border border-cyan-500/25 bg-black/40 font-mono text-xs font-bold text-[#00F0FF]"
          >
            {cal.heightUnit}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => stepHeight(-1)}
            aria-label="Decrease height"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/15 bg-black/40 flex items-center justify-center text-slate-200 hover:border-[#00F0FF]"
          >
            <Minus className="w-5 h-5" />
          </button>

          <div className="text-center">
            <span className="font-mono text-3xl font-extrabold text-white">
              {displayHeight}
            </span>
            {cal.heightUnit === 'CM' && (
              <span className="font-mono text-xs text-slate-400 ml-1.5">CM</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => stepHeight(1)}
            aria-label="Increase height"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/15 bg-black/40 flex items-center justify-center text-slate-200 hover:border-[#00F0FF]"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <input
          type="range"
          min={145}
          max={210}
          step={1}
          value={cal.heightCm}
          onChange={(e) => updateCalibration({ heightCm: Number(e.target.value) })}
          className="w-full accent-[#00F0FF] h-2 bg-white/10 rounded-lg cursor-pointer"
        />
      </HudFrame>

      {/* Availability Section */}
      <HudFrame className="p-4 sm:p-5 space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <Calendar className="w-4 h-4 text-[#00F0FF]" />
            <span>DAYS / WEEK</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {DAYS_OPTIONS.map((d) => {
              const active = cal.daysPerWeek === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    feedbackEngine.playSelect();
                    updateCalibration({ daysPerWeek: d });
                  }}
                  className={`min-h-[48px] rounded-xl border font-mono text-sm font-bold transition-all ${
                    active
                      ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white shadow-[0_0_14px_rgba(0,240,255,0.22)]'
                      : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                  }`}
                >
                  {d}D
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-1 border-t border-white/10">
          <div className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <Clock className="w-4 h-4 text-[#00F0FF]" />
            <span>SESSION DURATION</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {DURATION_OPTIONS.map((min) => {
              const active = cal.durationMin === min;
              return (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    feedbackEngine.playSelect();
                    updateCalibration({ durationMin: min });
                  }}
                  className={`min-h-[48px] rounded-xl border font-mono text-xs font-bold transition-all ${
                    active
                      ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white shadow-[0_0_14px_rgba(0,240,255,0.22)]'
                      : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                  }`}
                >
                  {min} MIN
                </button>
              );
            })}
          </div>
        </div>
      </HudFrame>

      <SystemBracketButton size="lg" variant="cyan" onClick={completeOnboardingStep2}>
        <span>GENERATE HUNTER LICENSE →</span>
      </SystemBracketButton>
    </motion.div>
  );
}
