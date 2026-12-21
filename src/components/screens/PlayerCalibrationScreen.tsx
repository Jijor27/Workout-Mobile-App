import { motion } from 'framer-motion';
import {
  Building2,
  Dumbbell,
  Flame,
  Home,
  Minus,
  Plus,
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
  const isNoEquipment =
    cal.homeGear.length === 1 && cal.homeGear[0] === 'bodyweight';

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

  function toggleHomeGear(gear: HomeEquipmentTag) {
    feedbackEngine.playClick();
    const exists = cal.homeGear.includes(gear);
    const next = exists ? cal.homeGear.filter((g) => g !== gear) : [...cal.homeGear, gear];
    updateCalibration({
      homeGear: next.length > 0 ? next : ['bodyweight'],
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="pt-5 pb-8"
    >
      <HudFrame showCrest className="p-5 sm:p-6 pt-7 space-y-6">
        {/* Clean Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <SystemExclamationBadge shape="square" />
            <h1 className="font-display text-sm sm:text-base font-extrabold tracking-[0.16em] text-white truncate">
              PLAYER CALIBRATION
            </h1>
          </div>
          <span
            className="font-mono text-[10px] tracking-widest uppercase"
            style={{ color: 'var(--sys-accent)' }}
          >
            BIOMETRICS
          </span>
        </div>

        {/* Biometrics (Two-column layout) */}
        <div className="grid grid-cols-2 gap-3.5">
          {/* WEIGHT */}
          <div className="hud-card-navy rounded-xl p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-display text-[11px] tracking-[0.14em] text-slate-400 font-bold">
                WEIGHT
              </span>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  updateCalibration({ weightUnit: cal.weightUnit === 'KG' ? 'LBS' : 'KG' });
                }}
                style={{ color: 'var(--sys-accent)' }}
                className="px-2 py-0.5 text-[10px] font-mono bg-white/5 border border-white/15 rounded-md"
              >
                {cal.weightUnit}
              </button>
            </div>

            <div className="flex items-baseline justify-center gap-1 my-1.5">
              <input
                aria-label="Weight value"
                type="number"
                step={cal.weightUnit === 'KG' ? 0.5 : 1}
                value={displayedWeight}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isFinite(val)) return;
                  const kg = cal.weightUnit === 'KG' ? val : val / 2.20462;
                  updateCalibration({
                    weightKg: Math.max(30, Math.min(250, Number(kg.toFixed(1)))),
                  });
                }}
                className="w-20 bg-transparent text-center font-mono text-2xl font-extrabold text-white focus:outline-none"
              />
              <span className="font-mono text-xs text-slate-400">{cal.weightUnit}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={() => adjustWeight(cal.weightUnit === 'KG' ? -0.5 : -1)}
                aria-label="Decrease weight"
                className="flex items-center justify-center py-1.5 bg-white/5 border border-white/10 hover:border-white/30 text-slate-300 rounded-lg"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adjustWeight(cal.weightUnit === 'KG' ? 0.5 : 1)}
                aria-label="Increase weight"
                className="flex items-center justify-center py-1.5 bg-white/5 border border-white/10 hover:border-white/30 text-slate-300 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* HEIGHT */}
          <div className="hud-card-navy rounded-xl p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-display text-[11px] tracking-[0.14em] text-slate-400 font-bold">
                HEIGHT
              </span>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  updateCalibration({ heightUnit: cal.heightUnit === 'CM' ? 'IN' : 'CM' });
                }}
                style={{ color: 'var(--sys-accent)' }}
                className="px-2 py-0.5 text-[10px] font-mono bg-white/5 border border-white/15 rounded-md"
              >
                {cal.heightUnit}
              </button>
            </div>

            <div className="flex items-baseline justify-center gap-1 my-1.5">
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
                className="w-20 bg-transparent text-center font-mono text-2xl font-extrabold text-white focus:outline-none"
              />
              <span className="font-mono text-xs text-slate-400">{cal.heightUnit}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={() => adjustHeight(-1)}
                aria-label="Decrease height"
                className="flex items-center justify-center py-1.5 bg-white/5 border border-white/10 hover:border-white/30 text-slate-300 rounded-lg"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adjustHeight(1)}
                aria-label="Increase height"
                className="flex items-center justify-center py-1.5 bg-white/5 border border-white/10 hover:border-white/30 text-slate-300 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* AVAILABILITY */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-xs tracking-[0.16em] text-slate-300 font-bold">
              AVAILABILITY
            </span>
            <div className="flex-1 hud-divider" />
          </div>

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
                  style={
                    active
                      ? {
                          borderColor: 'var(--sys-accent)',
                          backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`py-2.5 px-1 rounded-lg border font-mono text-[11px] font-bold transition-all ${
                    active ? '' : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                  }`}
                >
                  {days} DAYS
                </button>
              );
            })}
          </div>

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
                  style={
                    active
                      ? {
                          borderColor: 'var(--sys-accent)',
                          backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`py-2 rounded-lg border font-mono text-xs font-bold transition-all ${
                    active ? '' : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                  }`}
                >
                  {mins} MIN
                </button>
              );
            })}
          </div>
        </div>

        {/* ENVIRONMENT */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-xs tracking-[0.16em] text-slate-300 font-bold">
              ENVIRONMENT
            </span>
            <div className="flex-1 hud-divider" />
            {cal.environment === 'home' && (
              <span
                className="font-mono text-[10px] uppercase"
                style={{ color: 'var(--sys-accent)' }}
              >
                {isNoEquipment ? 'NO EQUIPMENT' : 'HOME GEAR'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ environment: 'home' });
              }}
              style={
                cal.environment === 'home'
                  ? {
                      borderColor: 'var(--sys-accent)',
                      backgroundColor: 'rgba(var(--sys-accent-rgb), 0.14)',
                    }
                  : undefined
              }
              className={`p-3.5 rounded-xl border text-left transition-all ${
                cal.environment === 'home'
                  ? 'shadow-[0_0_20px_rgba(var(--sys-accent-rgb),0.18)]'
                  : 'border-white/10 bg-black/30 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-white">
                  <Home className="w-4 h-4" style={{ color: 'var(--sys-accent)' }} />
                  HOME WORKOUT
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Bodyweight · Bar · DB
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                feedbackEngine.playSelect();
                updateCalibration({ environment: 'gym' });
              }}
              style={
                cal.environment === 'gym'
                  ? {
                      borderColor: 'var(--sys-accent)',
                      backgroundColor: 'rgba(var(--sys-accent-rgb), 0.14)',
                    }
                  : undefined
              }
              className={`p-3.5 rounded-xl border text-left transition-all ${
                cal.environment === 'gym'
                  ? 'shadow-[0_0_20px_rgba(var(--sys-accent-rgb),0.18)]'
                  : 'border-white/10 bg-black/30 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-white">
                  <Building2 className="w-4 h-4" style={{ color: 'var(--sys-accent)' }} />
                  GYM
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Barbells · Cables · Racks
              </div>
            </button>
          </div>

          {cal.environment === 'home' && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  updateCalibration({ homeGear: ['bodyweight'] });
                }}
                style={
                  isNoEquipment
                    ? {
                        borderColor: 'var(--sys-accent)',
                        backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
                        color: '#FFFFFF',
                      }
                    : undefined
                }
                className={`px-2.5 py-1.5 text-[11px] font-mono rounded-lg border transition-colors ${
                  isNoEquipment
                    ? 'font-bold'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                }`}
              >
                No Equipment (BW)
              </button>
              {HOME_GEAR_LABELS.filter((g) => g.id !== 'bodyweight').map((item) => {
                const selected = cal.homeGear.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHomeGear(item.id)}
                    style={
                      selected
                        ? {
                            borderColor: 'var(--sys-accent)',
                            color: 'var(--sys-accent)',
                          }
                        : undefined
                    }
                    className={`px-2.5 py-1.5 text-[11px] font-mono rounded-lg border transition-colors ${
                      selected
                        ? 'bg-white/5'
                        : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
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

        {/* INTEREST */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-xs tracking-[0.16em] text-slate-300 font-bold">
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
                  style={
                    active
                      ? {
                          borderColor: 'var(--sys-accent)',
                          backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`py-2.5 px-2 rounded-xl border font-display text-[11px] font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                    active ? '' : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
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

        {/* SCIENTIFIC PROTOCOL */}
        <div
          className="rounded-xl p-4 border text-center space-y-1.5"
          style={{
            borderColor: 'rgba(var(--sys-accent-rgb), 0.4)',
            backgroundColor: 'rgba(var(--sys-accent-rgb), 0.08)',
          }}
        >
          <div className="font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase">
            SCIENTIFIC PROTOCOL
          </div>
          <div
            className="font-mono text-xs sm:text-sm font-extrabold tracking-wide"
            style={{ color: 'var(--sys-accent)' }}
          >
            {protocol.summaryLine}
          </div>
          <p className="text-xs text-slate-300 font-hud">{protocol.subtext}</p>
        </div>

        {/* CTA */}
        <SystemBracketButton type="button" onClick={generateAndOpenQuest}>
          <span>GENERATE QUEST</span>
        </SystemBracketButton>
      </HudFrame>
    </motion.div>
  );
}
