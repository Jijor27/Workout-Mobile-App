import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Cpu, Flame, Shield } from 'lucide-react';
import { computeMacroTargets } from '../../data/fitnessMetrics';
import { useSystem } from '../../context/SystemContext';
import { feedbackEngine } from '../../utils/feedback';
import {
  BottomSheet,
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

export function CalibrationRevealScreen() {
  const { state, protocol, continueFromReveal } = useSystem();
  const [showScienceSheet, setShowScienceSheet] = useState(false);

  const macros = computeMacroTargets(state.calibration);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen flex flex-col justify-center py-8 space-y-5"
    >
      <HudFrame showCrest ornate variant="cyan" className="p-5 sm:p-6 pt-9 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-cyan-500/20">
          <div className="flex items-center gap-2.5">
            <SystemExclamationBadge variant="cyan" shape="square" />
            <div>
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#00F0FF] uppercase">
                [ HUNTER LICENSE ISSUED ]
              </div>
              <h1 className="font-display text-xl font-black text-white mt-0.5">
                {state.auth.codename}
              </h1>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-xl border border-[#00F0FF]/40 bg-[#00F0FF]/10 text-center">
            <div className="font-mono text-[9px] text-slate-400">RANK</div>
            <div className="font-display text-base font-black text-[#00F0FF]">
              {state.hunter.rank}
            </div>
          </div>
        </div>

        {/* Hero Metric 1: Daily Protein Target */}
        <div className="p-4 rounded-xl border border-cyan-500/20 bg-[#05070D]/75 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#00F0FF]" />
              DAILY PROTEIN TARGET
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {macros.calories} kcal / day
            </span>
          </div>
          <div className="font-mono text-3xl font-extrabold text-white system-title-glow">
            {macros.proteinGrams}g{' '}
            <span className="text-sm font-normal text-slate-400">protein</span>
          </div>
        </div>

        {/* Hero Metric 2: Scientific Protocol */}
        <div className="p-4 rounded-xl border border-cyan-500/20 bg-[#05070D]/75 space-y-1.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[#00F0FF] uppercase">
            <Cpu className="w-3.5 h-3.5" />
            <span>SCIENTIFIC PROTOCOL</span>
          </div>
          <div className="font-mono text-sm font-bold text-white">
            {protocol.summaryLine}
          </div>
          <div className="font-mono text-xs text-slate-400">
            Split: {protocol.splitTitle} ({state.calibration.daysPerWeek}d/wk ·{' '}
            {state.calibration.environment.toUpperCase()})
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            feedbackEngine.playClick();
            setShowScienceSheet(true);
          }}
          className="w-full min-h-[48px] px-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-cyan-500/35 flex items-center justify-center gap-2 font-mono text-xs text-slate-300"
        >
          <BookOpen className="w-4 h-4 text-[#00F0FF]" />
          <span>VIEW SCIENCE & MACRO BREAKDOWN</span>
        </button>

        <SystemBracketButton size="lg" variant="cyan" onClick={continueFromReveal}>
          <Shield className="w-4 h-4" />
          <span>CONFIRM HUNTER LICENSE →</span>
        </SystemBracketButton>
      </HudFrame>

      <BottomSheet
        isOpen={showScienceSheet}
        onClose={() => setShowScienceSheet(false)}
        eyebrow="REAWAKEN AI ENGINE"
        title="Protocol & Macro Formula"
      >
        <div className="p-4 rounded-xl border border-cyan-500/20 bg-black/40 space-y-2">
          <div className="font-display text-xs font-bold text-[#00F0FF] uppercase">
            {protocol.splitTitle}
          </div>
          <p className="font-mono text-xs text-slate-300 leading-relaxed">
            {protocol.subtext} Default rest timer: {protocol.restSecondsDefault}s between
            working sets at {protocol.rpeRange}.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
            <div className="font-mono text-[10px] text-slate-400">CARBS</div>
            <div className="font-mono text-base font-bold text-white mt-0.5">
              {macros.carbsGrams}g
            </div>
          </div>
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
            <div className="font-mono text-[10px] text-slate-400">FATS</div>
            <div className="font-mono text-base font-bold text-white mt-0.5">
              {macros.fatsGrams}g
            </div>
          </div>
          <div className="p-3 rounded-xl border border-white/10 bg-black/40 text-center">
            <div className="font-mono text-[10px] text-slate-400">EST. BMR</div>
            <div className="font-mono text-base font-bold text-white mt-0.5">
              {macros.bmr}
            </div>
          </div>
        </div>
      </BottomSheet>
    </motion.div>
  );
}
