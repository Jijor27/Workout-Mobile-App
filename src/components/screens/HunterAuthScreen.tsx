import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, ShieldCheck, Sparkles, User, Zap } from 'lucide-react';
import { RANK_LADDER } from '../../data/questEngine';
import { useSystem } from '../../context/SystemContext';
import { HunterRank } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import {
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

export function HunterAuthScreen() {
  const { state, awakenHunter, instantGuestAwakening } = useSystem();
  const [codenameOrEmail, setCodenameOrEmail] = useState(
    state.auth.codename === 'PLAYER-01' ? '' : state.auth.codename
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRank, setSelectedRank] = useState<HunterRank>(state.auth.awakeningRank);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!codenameOrEmail.trim()) {
      feedbackEngine.playAlert();
      setErrorMsg('Enter your Hunter Codename or Email to awaken.');
      return;
    }
    setErrorMsg(null);
    setVerifying(true);
    feedbackEngine.playSystemVerify();

    window.setTimeout(() => {
      awakenHunter({
        codenameOrEmail: codenameOrEmail.trim(),
        awakeningRank: selectedRank,
      });
      setVerifying(false);
    }, 650);
  }

  return (
    <div className="min-h-screen flex flex-col justify-center py-8 px-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-5"
      >
        <div className="text-center space-y-1.5">
          <div className="font-mono text-[10px] tracking-[0.26em] text-[#00F0FF] uppercase">
            [ SYSTEM NOTICE ]
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-[0.12em] text-white system-title-glow">
            HUNTER AWAKENING
          </h1>
          <p className="font-mono text-xs text-slate-400">
            Local profile save · Private & offline-ready
          </p>
        </div>

        {/* Instant Guest Awakening Hero CTA */}
        <HudFrame className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-sm font-bold text-white tracking-wider">
                QUICK START
              </div>
              <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                Start training in 30 seconds as E-Rank Guest.
              </p>
            </div>
            <Sparkles className="w-5 h-5 text-[#00F0FF] shrink-0" />
          </div>
          <SystemBracketButton
            type="button"
            size="lg"
            variant="cyan"
            onClick={instantGuestAwakening}
          >
            <Zap className="w-4 h-4" />
            <span>INSTANT GUEST AWAKENING</span>
          </SystemBracketButton>
        </HudFrame>

        {/* Named Hunter Sign-In */}
        <HudFrame className="p-4 sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
              <SystemExclamationBadge variant="cyan" shape="square" />
              <div className="font-display text-xs font-bold tracking-[0.14em] text-slate-200 uppercase">
                HUNTER CREDENTIALS
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                Codename or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#00F0FF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={codenameOrEmail}
                  onChange={(e) => setCodenameOrEmail(e.target.value)}
                  placeholder="JINWOO"
                  className="w-full min-h-[48px] bg-[#05070D]/80 border border-cyan-500/20 focus:border-[#00F0FF] rounded-xl pl-10 pr-4 font-mono text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                Passkey (Optional Local Lock)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#00F0FF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[48px] bg-[#05070D]/80 border border-cyan-500/20 focus:border-[#00F0FF] rounded-xl pl-10 pr-12 font-mono text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle passkey visibility"
                  className="min-w-[48px] min-h-[48px] flex items-center justify-center absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                Starting Rank
              </label>
              <div className="grid grid-cols-6 gap-1.5">
                {RANK_LADDER.map((rank) => {
                  const active = selectedRank === rank;
                  return (
                    <button
                      key={rank}
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setSelectedRank(rank);
                      }}
                      className={`min-h-[48px] rounded-xl border font-display text-sm font-black transition-all ${
                        active
                          ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white shadow-[0_0_14px_rgba(0,240,255,0.28)]'
                          : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                      }`}
                    >
                      {rank}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl border border-[#FF2E63]/40 bg-[#FF2E63]/10 font-mono text-xs text-[#FF85A5]">
                {errorMsg}
              </div>
            )}

            <SystemBracketButton type="submit" size="lg" variant="violet" disabled={verifying}>
              <ShieldCheck className="w-4 h-4" />
              <span>{verifying ? 'VERIFYING...' : 'ARISE // SIGN IN'}</span>
            </SystemBracketButton>
          </form>
        </HudFrame>
      </motion.div>
    </div>
  );
}
