import { motion } from 'framer-motion';
import {
  Building2,
  Dumbbell,
  Flame,
  Home,
  Minus,
  Plus,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import {
  HomeEquipmentTag,
  SessionDurationMin,
  TrainingDaysPerWeek,
  TrainingInterest,
} from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import {
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

const DAY_OPTIONS: TrainingDaysPerWeek[] = [2, 3, 4, 5, 6];
const DURATION_OPTIONS: SessionDurationMin[] = [30, 45, 60, 90];

const INTEREST_OPTIONS: Array<{
  value: TrainingInterest;
  label: string;
}> = [
  { value: 'hypertrophy', label: 'HYPERTROPHY' },
  { value: 'strength', label: 'STRENGTH' },
  { value: 'fat_loss', label: 'FAT LOSS' },
];

const HOME_GEAR_LABELS: Array<{ id: HomeEquipmentTag; label: string }> = [
  { id: 'bodyweight', label: 'Bodyweight' },
  { id: 'pullup_bar', label: 'Pull-Up Bar' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'bands', label: 'Bands/Towel' },
];

export function PlayerCalibrationScreen() {
  const { state, protocol, updateCalibration, generateAndOpenQuest } = useSystem();
  const cal = state.calibration;

  const displayedWeight =
    cal.weightUnit === 'KG'
      ? Number(cal.weightKg.toFixed(1))
      : Number((cal.weightKg * 2.20462).toFixed(1));

  const displayedHeight =
    cal.heightUnit === 'CM'
      ? Math.round(cal.heightCm)
      : Number((cal.heightCm / 2.54).toFixed(1));

  function adjustWeight(deltaDisplay: number) {
    feedbackEngine.playClick();
    const nextDisplay = Math.max(
      cal.weightUnit === 'KG' ? 35 : 75,
      Math.min(cal.weightUnit === 'KG' ? 220 : 485, displayedWeight + deltaDisplay)
    );
    const kg =
      cal.weightUnit === 'KG' ? nextDisplay : Number((nextDisplay / 2.20462).toFixed(1));
    updateCalibration({ weightKg: Number(kg.toFixed(1)) });
  }

  function adjustHeight(deltaDisplay: number) {
    feedbackEngine.playClick();
    const nextDisplay = Math.max(
      cal.heightUnit === 'CM' ? 120 : 48,
      Math.min(cal.heightUnit === 'CM' ? 230 : 90, displayedHeight + deltaDisplay)
    );
    const cm =
      cal.heightUnit === 'CM' ? nextDisplay : Number((nextDisplay * 2.54).toFixed(1));
    updateCalibration({ heightCm: Math.round(cm) });
  }

  function toggleWeightUnit() {
    feedbackEngine.playSelect();
    updateCalibration({
      weightUnit: cal.weightUnit === 'KG' ? 'LBS' : 'KG',
    });
  }

  function toggleHeightUnit() {
    feedbackEngine.playSelect();
    updateCalibration({
      heightUnit: cal.heightUnit === 'CM' ? 'IN' : 'CM',
    });
  }

  function toggleHomeGear(gear: HomeEquipmentTag) {
    feedbackEngine.playClick();
    const exists = cal.homeGear.includes(gear);
    const next = exists
      ? cal.homeGear.filter((g) => g !== gear)
      : [...cal.homeGear, gear];
    updateCalibration({
      homeGear: next.length > 0 ? next : ['bodyweight'],
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="pt-4 pb-6"
    >
      <HudFrame showCrest variant="cyan" className="p-4 sm:p-6 pt-7">
        {/* Top Header: [!] PLAYER CALIBRATION */}
        <div className="border border-[#00F0FF]/70 bg-gradient-to-r from-[#0F1326] via-[#121832] to-[#0F1326] px-3.5 py-2.5 rounded-[3px] flex items-center justify-between gap-2 shadow-[0_0_20px_rgba(0,240,255,0.22)] mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <SystemExclamationBadge variant="cyan" shape="square" />
            <h1 className="font-display text-sm sm:text-base font-extrabold tracking-[0.18em] text-[#E8FFFF] system-title-glow truncate">
              PLAYER CALIBRATION
            </h1>
          </div>
          <span className="font-mono text-[10px] tracking-widest text-[#00F0FF]/80 border border-[#00F0FF]/35 px-2 py-0.5 rounded-[2px] shrink-0">
            INTAKE v2
          </span>
        </div>

        {/* Biometrics (Two-column layout) */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {/* Card 1: WEIGHT */}
          <div className="hud-card-navy rounded-[3px] p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-[11px] tracking-[0.18em] text-[#00F0FF] font-bold">
                WEIGHT
              </span>
              <button
                type="button"
                onClick={toggleWeightUnit}
                className="px-1.5 py-0.5 text-[10px] font-mono border border-[#00F0FF]/45 bg-[#05070D] text-[#00F0FF] rounded-[2px] hover:bg-[#00F0FF]/15 transition-colors"
                title="Toggle KG / LBS"
              >
                {cal.weightUnit}
              </button>
            </div>

            <div className="flex items-baseline justify-center gap-1.5 my-1">
              <input
                aria-label="Weight value"
                type="number"
                step={cal.weightUnit === 'KG' ? 0.5 : 1}
                value={displayedWeight}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isFinite(val)) return;
                  const kg = cal.weightUnit === 'KG' ? val : val / 2.20462;
                  updateCalibration({ weightKg: Math.max(30, Math.min(250, Number(kg.toFixed(1)))) });
                }}
                className="w-20 bg-transparent text-center font-mono text-xl sm:text-2xl font-extrabold text-white focus:outline-none focus:text-[#00F0FF]"
              />
              <span className="font-mono text-xs text-[#00F0FF]/85 font-bold">
                {cal.weightUnit}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => adjustWeight(cal.weightUnit === 'KG' ? -0.5 : -1)}
                aria-label="Decrease weight"
                className="flex items-center justify-center py-1.5 bg-[#05070D]/80 border border-[#223456] hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-[2px] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adjustWeight(cal.weightUnit === 'KG' ? 0.5 : 1)}
                aria-label="Increase weight"
                className="flex items-center justify-center py-1.5 bg-[#05070D]/80 border border-[#223456] hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-[2px] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2: HEIGHT */}
          <div className="hud-card-navy rounded-[3px] p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-[11px] tracking-[0.18em] text-[#00F0FF] font-bold">
                HEIGHT
              </span>
              <button
                type="button"
                onClick={toggleHeightUnit}
                className="px-1.5 py-0.5 text-[10px] font-mono border border-[#00F0FF]/45 bg-[#05070D] text-[#00F0FF] rounded-[2px] hover:bg-[#00F0FF]/15 transition-colors"
                title="Toggle CM / IN"
              >
                {cal.heightUnit}
              </button>
            </div>

            <div className="flex items-baseline justify-center gap-1.5 my-1">
              <input
                aria-label="Height value"
                type="number"
                step={1}
                value={displayedHeight}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isFinite(val)) return;
                  const cm = cal.heightUnit === 'CM' ? val : val * 2.54;
                  updateCalibration({ heightCm: Math.max(110, Math.min(240, Math.round(cm))) });
                }}
                className="w-20 bg-transparent text-center font-mono text-xl sm:text-2xl font-extrabold text-white focus:outline-none focus:text-[#00F0FF]"
              />
              <span className="font-mono text-xs text-[#00F0FF]/85 font-bold">
                {cal.heightUnit}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => adjustHeight(-1)}
                aria-label="Decrease height"
                className="flex items-center justify-center py-1.5 bg-[#05070D]/80 border border-[#223456] hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-[2px] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adjustHeight(1)}
                aria-label="Increase height"
                className="flex items-center justify-center py-1.5 bg-[#05070D]/80 border border-[#223456] hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-[2px] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* AVAILABILITY Section */}
        <div className="mb-5">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="font-display text-xs tracking-[0.2em] text-[#00F0FF] font-bold">
              AVAILABILITY
            </span>
            <div className="flex-1 hud-divider" />
          </div>

          <div className="space-y-2.5">
            {/* Days / Wk */}
            <div className="grid grid-cols-5 gap-1.5">
              {DAY_OPTIONS.map((days) => {
                const active = cal.daysPerWeek === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => {
                      feedbackEngine.playSelect();
                      updateCalibration({ daysPerWeek: days });
                    }}
                    className={`py-2 px-1 rounded-[3px] border font-mono text-[11px] sm:text-xs font-bold transition-all ${
                      active
                        ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-[#00F0FF] shadow-[0_0_14px_rgba(0,240,255,0.38)]'
                        : 'border-[#223456] bg-[#0B0E1B] text-[#5B77A3] hover:border-[#00F0FF]/40 hover:text-slate-200'
                    }`}
                  >
                    {days} DAYS / WK
                  </button>
                );
              })}
            </div>

            {/* Session Duration */}
            <div className="grid grid-cols-4 gap-1.5">
              {DURATION_OPTIONS.map((mins) => {
                const active = cal.durationMin === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      feedbackEngine.playSelect();
                      updateCalibration({ durationMin: mins });
                    }}
                    className={`py-2 rounded-[3px] border font-mono text-xs font-bold transition-all ${
                      active
                        ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-[#00F0FF] shadow-[0_0_14px_rgba(0,240,255,0.38)]'
                        : 'border-[#223456] bg-[#0B0E1B] text-[#5B77A3] hover:border-[#00F0FF]/40 hover:text-slate-200'
                    }`}
                  >
                    {mins} MIN
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ENVIRONMENT Section (Home-Workout Priority) */}
        <div className="mb-5">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="font-display text-xs tracking-[0.2em] text-[#00F0FF] font-bold">
              ENVIRONMENT
            </span>
            <div className="flex-1 hud-divider" />
            <span className="font-mono text-[10px] text-[#00F0FF]/80 uppercase">
              HOME PRIORITY
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* HOME WORKOUT */}
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ environment: 'home' });
              }}
              className={`relative p-3.5 rounded-[3px] border text-left transition-all ${
                cal.environment === 'home'
                  ? 'border-[#00F0FF] bg-gradient-to-br from-[#0F2442] to-[#0B0E1B] shadow-[0_0_20px_rgba(0,240,255,0.38)]'
                  : 'border-[#223456] bg-[#0B0E1B]/75 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider ${
                    cal.environment === 'home' ? 'text-[#00F0FF]' : 'text-[#5B77A3]'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  HOME WORKOUT
                </span>
                {cal.environment === 'home' && (
                  <span className="w-2 h-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
                )}
              </div>

              {/* Icons for bodyweight / pull-up bar / dumbbells */}
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border border-[#00F0FF]/35 bg-[#05070D]/80 text-[#00F0FF]">
                  <Sparkles className="w-3 h-3" /> BW
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border border-[#00F0FF]/35 bg-[#05070D]/80 text-[#00F0FF]">
                  <TrendingUp className="w-3 h-3" /> BAR
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border border-[#00F0FF]/35 bg-[#05070D]/80 text-[#00F0FF]">
                  <Dumbbell className="w-3 h-3" /> DB
                </span>
              </div>
            </button>

            {/* GYM */}
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ environment: 'gym' });
              }}
              className={`relative p-3.5 rounded-[3px] border text-left transition-all ${
                cal.environment === 'gym'
                  ? 'border-[#00F0FF] bg-gradient-to-br from-[#0F2442] to-[#0B0E1B] shadow-[0_0_20px_rgba(0,240,255,0.38)]'
                  : 'border-[#223456] bg-[#0B0E1B]/75 text-[#49638E] hover:border-[#223456]/80 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wider ${
                    cal.environment === 'gym' ? 'text-[#00F0FF]' : 'text-[#5B77A3]'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  GYM
                </span>
                {cal.environment === 'gym' && (
                  <span className="w-2 h-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
                )}
              </div>
              <div className="text-[11px] font-mono text-[#5B77A3]">
                Barbells • Cables • Machines
              </div>
            </button>
          </div>

          {cal.environment === 'home' && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {HOME_GEAR_LABELS.map((item) => {
                const selected = cal.homeGear.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHomeGear(item.id)}
                    className={`px-2 py-1 text-[10px] font-mono rounded-[2px] border transition-colors ${
                      selected
                        ? 'border-[#00F0FF]/55 bg-[#00F0FF]/10 text-[#00F0FF]'
                        : 'border-[#223456] bg-[#05070D]/60 text-[#5B77A3]'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* INTEREST Section */}
        <div className="mb-5">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="font-display text-xs tracking-[0.2em] text-[#00F0FF] font-bold">
              INTEREST
            </span>
            <div className="flex-1 hud-divider" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {INTEREST_OPTIONS.map((opt) => {
              const active = cal.interest === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    feedbackEngine.playSelect();
                    updateCalibration({ interest: opt.value });
                  }}
                  className={`py-2.5 px-2 rounded-[3px] border font-display text-[11px] sm:text-xs font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                    active
                      ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF] shadow-[0_0_16px_rgba(0,240,255,0.42)]'
                      : 'border-[#223456] bg-[#0B0E1B] text-[#5B77A3] hover:border-[#00F0FF]/40 hover:text-slate-200'
                  }`}
                >
                  {opt.value === 'hypertrophy' && <Zap className="w-3.5 h-3.5 shrink-0" />}
                  {opt.value === 'strength' && <Dumbbell className="w-3.5 h-3.5 shrink-0" />}
                  {opt.value === 'fat_loss' && <Flame className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SCIENTIFIC PROTOCOL Display */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="font-display text-xs tracking-[0.2em] text-[#00F0FF] font-bold">
              SCIENTIFIC PROTOCOL
            </span>
            <div className="flex-1 hud-divider" />
          </div>

          <div className="border border-[#00F0FF]/65 bg-gradient-to-br from-[#121832] via-[#0F1326] to-[#0B0E1B] rounded-[3px] p-3.5 shadow-[0_0_20px_rgba(0,240,255,0.18)]">
            <div className="font-mono text-xs sm:text-sm font-extrabold tracking-[0.08em] text-[#00F0FF] system-title-glow text-center">
              {protocol.summaryLine}
            </div>
            <p className="text-xs text-slate-300 text-center mt-1.5 font-hud tracking-wide">
              {protocol.subtext}
            </p>
            <div className="mt-2.5 pt-2 border-t border-[#00F0FF]/20 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>SPLIT: {protocol.splitTitle.toUpperCase()}</span>
              <span className="text-[#C084FC]">RPE {protocol.rpeRange}</span>
            </div>
          </div>
        </div>

        {/* CTA Button: GENERATE QUEST */}
        <SystemBracketButton type="button" onClick={generateAndOpenQuest}>
          <span>GENERATE QUEST</span>
        </SystemBracketButton>
      </HudFrame>
    </motion.div>
  );
}
