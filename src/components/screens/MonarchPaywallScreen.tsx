import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Crown, Lock } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { feedbackEngine } from '../../utils/feedback';
import { HudFrame, SystemBracketButton } from '../HudPrimitives';

const COMPARISON_ROWS = [
  {
    feature: 'Home-Priority AI Quest Engine',
    free: 'Included',
    pro: 'Included',
  },
  {
    feature: 'Focus Mode & Muscle Heatmap',
    free: 'Included',
    pro: 'Included',
  },
  {
    feature: 'Full HD Form Archive & Custom Sets',
    free: 'Core Library',
    pro: 'Unlimited Vault',
  },
  {
    feature: 'Rank-Locked AURA Themes',
    free: 'Earn via Rank-Up',
    pro: 'Instant Unlock',
  },
];

export function MonarchPaywallScreen() {
  const { activateMonarchPass, continueFreeRank } = useSystem();
  const [billingPlan, setBillingPlan] = useState<'annual' | 'monthly'>('annual');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen flex flex-col justify-center py-8"
    >
      <HudFrame showCrest ornate variant="violet" className="p-5 sm:p-6 pt-9 space-y-5">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#8A2BE2]/50 bg-[#8A2BE2]/15 font-mono text-[10px] tracking-[0.2em] text-[#D8B4FE] uppercase">
            <Crown className="w-3.5 h-3.5 text-[#F5B041]" />
            <span>ELITE SYSTEM UPGRADE</span>
          </div>
          <h1 className="font-display text-2xl font-black text-white shadow-title-glow">
            SHADOW MONARCH PASS
          </h1>
          <p className="font-mono text-xs text-slate-300">
            Unlock every Shadow Aura theme and full ExerciseDB vault access immediately.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-black/50 border border-white/10">
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              setBillingPlan('annual');
            }}
            className={`min-h-[56px] px-3 py-2 rounded-xl border text-left transition-all ${
              billingPlan === 'annual'
                ? 'border-[#8A2BE2] bg-[#8A2BE2]/25 text-white shadow-[0_0_18px_rgba(138,43,226,0.3)]'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-display text-xs font-extrabold">ANNUAL</span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#00F0FF]/20 text-[#00F0FF] font-bold">
                7-DAY FREE
              </span>
            </div>
            <div className="font-mono text-xs text-slate-200 mt-0.5">
              $59.99/yr <span className="text-[10px] text-slate-400">($4.99/mo)</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              feedbackEngine.playSelect();
              setBillingPlan('monthly');
            }}
            className={`min-h-[56px] px-3 py-2 rounded-xl border text-left transition-all ${
              billingPlan === 'monthly'
                ? 'border-[#8A2BE2] bg-[#8A2BE2]/25 text-white shadow-[0_0_18px_rgba(138,43,226,0.3)]'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <div className="font-display text-xs font-extrabold">MONTHLY</div>
            <div className="font-mono text-xs text-slate-200 mt-0.5">$9.99 / mo</div>
          </button>
        </div>

        {/* Clean Feature Comparison Table */}
        <div className="rounded-xl border border-white/10 bg-[#05070D]/75 overflow-hidden">
          <div className="grid grid-cols-12 px-3.5 py-2.5 border-b border-white/10 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            <span className="col-span-6">CAPABILITY</span>
            <span className="col-span-3 text-center">FREE</span>
            <span className="col-span-3 text-right text-[#D8B4FE]">MONARCH</span>
          </div>

          <div className="divide-y divide-white/5">
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.feature}
                className="grid grid-cols-12 items-center px-3.5 py-3 gap-2"
              >
                <span className="col-span-6 font-mono text-[11px] text-slate-200 leading-tight">
                  {row.feature}
                </span>
                <span className="col-span-3 text-center font-mono text-[10px] text-slate-400 inline-flex items-center justify-center gap-1">
                  {row.free === 'Earn via Rank-Up' && <Lock className="w-2.5 h-2.5" />}
                  {row.free}
                </span>
                <span className="col-span-3 text-right font-mono text-[10px] text-[#00F0FF] font-semibold inline-flex items-center justify-end gap-1">
                  <Check className="w-3 h-3 shrink-0" />
                  {row.pro}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <SystemBracketButton
            size="lg"
            variant="violet"
            onClick={() => activateMonarchPass(billingPlan)}
          >
            <Crown className="w-4 h-4" />
            <span>
              {billingPlan === 'annual'
                ? 'START 7-DAY FREE TRIAL'
                : 'UNLOCK MONARCH PASS'}
            </span>
          </SystemBracketButton>

          <button
            type="button"
            onClick={continueFreeRank}
            className="w-full min-h-[48px] flex items-center justify-center font-mono text-xs text-slate-400 hover:text-white underline underline-offset-4 transition-colors"
          >
            Continue with Free E-Rank
          </button>
        </div>
      </HudFrame>
    </motion.div>
  );
}
