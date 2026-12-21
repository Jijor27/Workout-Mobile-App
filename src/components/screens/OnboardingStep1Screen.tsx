import { Building2, Dumbbell, Flame, Home, Shield, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSystem } from '../../context/SystemContext';
import { HomeEquipmentTag, TrainingInterest } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { HudFrame, SystemBracketButton } from '../HudPrimitives';

const INTEREST_CARDS: Array<{
  id: TrainingInterest;
  label: string;
  metric: string;
  icon: typeof Dumbbell;
}> = [
  {
    id: 'hypertrophy',
    label: 'HYPERTROPHY',
    metric: '10–14 sets/wk · RIR 1–2',
    icon: Dumbbell,
  },
  {
    id: 'strength',
    label: 'STRENGTH',
    metric: 'Heavy tension · RIR 2',
    icon: Shield,
  },
  {
    id: 'fat_loss',
    label: 'FAT LOSS',
    metric: 'Muscle retention · High density',
    icon: Flame,
  },
];

export function OnboardingStep1Screen() {
  const { state, updateCalibration, completeOnboardingStep1 } = useSystem();
  const cal = state.calibration;
  const isPureBodyweight = cal.homeGear.length === 1 && cal.homeGear[0] === 'bodyweight';

  function selectNoEquipmentOnly() {
    feedbackEngine.playSelect();
    updateCalibration({ homeGear: ['bodyweight'] });
  }

  function toggleEquipment(tag: Exclude<HomeEquipmentTag, 'bodyweight'>) {
    feedbackEngine.playSelect();
    const exists = cal.homeGear.includes(tag);
    const next = exists
      ? cal.homeGear.filter((g) => g !== tag)
      : [...cal.homeGear, tag];
    updateCalibration({
      homeGear: next.includes('bodyweight') ? next : ['bodyweight', ...next],
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-6 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#00F0FF] uppercase">
            CALIBRATION // STEP 1 OF 2
          </span>
          <div className="flex gap-1.5">
            <span className="w-6 h-1.5 rounded-full bg-[#00F0FF]" />
            <span className="w-6 h-1.5 rounded-full bg-white/15" />
          </div>
        </div>
        <h1 className="font-display text-2xl font-black text-white tracking-wide">
          TRAINING ARENA & GOAL
        </h1>
        <p className="font-mono text-xs text-slate-400">
          REAWAKEN prioritizes zero-excuse home hypertrophy by default.
        </p>
      </div>

      {/* Environment Selection */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            ENVIRONMENT
          </span>
          <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30">
            HOME PRIORITY
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              updateCalibration({ environment: 'home' });
            }}
            className={`min-h-[84px] p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
              cal.environment === 'home'
                ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white shadow-[0_0_20px_rgba(0,240,255,0.2)]'
                : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
            }`}
          >
            <Home
              className={`w-5 h-5 ${
                cal.environment === 'home' ? 'text-[#00F0FF]' : 'text-slate-500'
              }`}
            />
            <div>
              <div className="font-display text-xs font-extrabold tracking-wider">
                HOME WORKOUT
              </div>
              <div className="font-mono text-[10px] opacity-80 mt-0.5">
                Bodyweight & Gear
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              updateCalibration({ environment: 'gym' });
            }}
            className={`min-h-[84px] p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
              cal.environment === 'gym'
                ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white shadow-[0_0_20px_rgba(0,240,255,0.2)]'
                : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
            }`}
          >
            <Building2
              className={`w-5 h-5 ${
                cal.environment === 'gym' ? 'text-[#00F0FF]' : 'text-slate-500'
              }`}
            />
            <div>
              <div className="font-display text-xs font-extrabold tracking-wider">
                GYM ARENA
              </div>
              <div className="font-mono text-[10px] opacity-80 mt-0.5">
                Cables & Free Weights
              </div>
            </div>
          </button>
        </div>

        {/* Home Equipment Chips */}
        {cal.environment === 'home' && (
          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <div className="font-mono text-[10px] tracking-[0.16em] text-slate-400 uppercase">
              HOME GEAR AVAILABLE
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={selectNoEquipmentOnly}
                className={`min-h-[48px] px-3 rounded-xl border font-mono text-xs font-semibold transition-all ${
                  isPureBodyweight
                    ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                    : 'border-white/10 bg-black/40 text-slate-300'
                }`}
              >
                No Equipment (BW)
              </button>

              {(
                [
                  { id: 'dumbbells', label: 'Dumbbells' },
                  { id: 'pullup_bar', label: 'Pull-Up Bar' },
                  { id: 'bands', label: 'Bands / Towel' },
                ] as const
              ).map((gear) => {
                const active = cal.homeGear.includes(gear.id);
                return (
                  <button
                    key={gear.id}
                    type="button"
                    onClick={() => toggleEquipment(gear.id)}
                    className={`min-h-[48px] px-3 rounded-xl border font-mono text-xs font-semibold transition-all ${
                      active
                        ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white'
                        : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                    }`}
                  >
                    {gear.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </HudFrame>

      {/* Training Goal */}
      <HudFrame className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-[#00F0FF]" />
          <span className="font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            PRIMARY GOAL
          </span>
        </div>

        <div className="space-y-2.5">
          {INTEREST_CARDS.map((card) => {
            const Icon = card.icon;
            const active = cal.interest === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  feedbackEngine.playSelect();
                  updateCalibration({ interest: card.id });
                }}
                className={`w-full min-h-[56px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                  active
                    ? 'border-[#00F0FF] bg-[#00F0FF]/12 text-white shadow-[0_0_16px_rgba(0,240,255,0.16)]'
                    : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#00F0FF]' : 'text-slate-500'
                    }`}
                  />
                  <span className="font-display text-xs font-extrabold tracking-wider">
                    {card.label}
                  </span>
                </div>
                <span className="font-mono text-[11px] opacity-80">{card.metric}</span>
              </button>
            );
          })}
        </div>
      </HudFrame>

      <SystemBracketButton size="lg" variant="cyan" onClick={completeOnboardingStep1}>
        <span>NEXT // BIOMETRICS & SCHEDULE →</span>
      </SystemBracketButton>
    </motion.div>
  );
}
