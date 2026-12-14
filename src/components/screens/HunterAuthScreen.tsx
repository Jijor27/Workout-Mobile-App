import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, KeyRound, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { RANK_LADDER, RANK_META } from '../../data/questEngine';
import { useSystem } from '../../context/SystemContext';
import { HunterRank } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import {
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

type VerifyStage = 'idle' | 'scanning' | 'syncing' | 'arise';

export function HunterAuthScreen() {
  const { state, awakenHunter } = useSystem();
  const [codenameOrEmail, setCodenameOrEmail] = useState(
    state.auth.email || (state.auth.codename !== 'PLAYER-01' ? state.auth.codename : '')
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [awakeningRank, setAwakeningRank] = useState<HunterRank>(state.auth.awakeningRank || 'E');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyStage, setVerifyStage] = useState<VerifyStage>('idle');

  function runAriseSequence(targetCodename: string, rank: HunterRank) {
    setErrorMsg(null);
    feedbackEngine.playSystemVerify();
    setVerifyStage('scanning');

    window.setTimeout(() => {
      feedbackEngine.playSelect();
      setVerifyStage('syncing');
    }, 650);

    window.setTimeout(() => {
      feedbackEngine.playArise();
      setVerifyStage('arise');
    }, 1300);

    window.setTimeout(() => {
      awakenHunter({
        codenameOrEmail: targetCodename,
        awakeningRank: rank,
      });
      setVerifyStage('idle');
    }, 2250);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (verifyStage !== 'idle') return;

    const trimmed = codenameOrEmail.trim();
    if (!trimmed) {
      feedbackEngine.playAlert();
      setErrorMsg('Enter an Email or Hunter Codename to initiate System synchronization.');
      return;
    }
    if (password.length < 4) {
      feedbackEngine.playAlert();
      setErrorMsg('Access Passkey must contain at least 4 characters.');
      return;
    }

    runAriseSequence(trimmed, awakeningRank);
  }

  function handleQuickDemoAwaken() {
    if (verifyStage !== 'idle') return;
    const demoName = codenameOrEmail.trim() || 'SUNG-JINWOO';
    setCodenameOrEmail(demoName);
    setPassword('arise-01');
    runAriseSequence(demoName, awakeningRank);
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-3rem)] py-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-7"
      >
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/5 font-mono text-[10px] tracking-[0.24em] uppercase mb-3"
          style={{ color: 'var(--sys-accent)' }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--sys-accent)' }}
          />
          SOLO LEVELING // SYSTEM
        </div>
        <h1 className="font-display text-3xl font-black tracking-[0.18em] text-white system-title-glow">
          SYSTEM <span style={{ color: 'var(--sys-accent)' }}>//</span> ARISE
        </h1>
        <p className="font-hud text-sm tracking-wide text-slate-400 mt-1.5">
          Scientific Home Hypertrophy &amp; Hunter Progression
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <HudFrame showCrest className="p-6 pt-8 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-white/10">
            <SystemExclamationBadge shape="square" />
            <div className="min-w-0">
              <div
                className="font-mono text-[10px] tracking-[0.2em] uppercase"
                style={{ color: 'var(--sys-accent)' }}
              >
                AUTHENTICATION GATE
              </div>
              <h2 className="font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-white truncate">
                [SYSTEM NOTICE]: HUNTER AWAKENING
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="hunter-codename"
                className="block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase mb-1.5"
              >
                EMAIL / CODENAME
              </label>
              <div className="relative">
                <UserCheck
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--sys-accent)' }}
                />
                <input
                  id="hunter-codename"
                  type="text"
                  value={codenameOrEmail}
                  onChange={(e) => {
                    setCodenameOrEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="SUNG-JINWOO or hunter@system.io"
                  className="w-full bg-black/45 border border-white/15 focus:border-[var(--sys-accent)] pl-10 pr-3.5 py-3 text-sm font-mono text-white placeholder:text-slate-600 rounded-xl focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="hunter-passkey"
                className="block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase mb-1.5"
              >
                PASSWORD
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--sys-accent)' }}
                />
                <input
                  id="hunter-passkey"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="••••••••"
                  className="w-full bg-black/45 border border-white/15 focus:border-[var(--sys-accent)] pl-10 pr-10 py-3 text-sm font-mono text-white placeholder:text-slate-600 rounded-xl focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => {
                    feedbackEngine.playClick();
                    setShowPassword((v) => !v);
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-slate-400 uppercase mb-2">
                <span>AWAKENING RANK</span>
                <span style={{ color: 'var(--sys-accent)' }}>
                  {RANK_META[awakeningRank].label}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {RANK_LADDER.map((rank) => {
                  const active = awakeningRank === rank;
                  return (
                    <button
                      key={rank}
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setAwakeningRank(rank);
                      }}
                      style={
                        active
                          ? {
                              borderColor: 'var(--sys-accent)',
                              backgroundColor: 'rgba(var(--sys-accent-rgb), 0.2)',
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`py-2.5 font-display text-xs font-bold rounded-lg border transition-all ${
                        active
                          ? 'shadow-[0_0_14px_rgba(var(--sys-accent-rgb),0.3)]'
                          : 'border-white/10 bg-black/35 text-slate-400 hover:text-white'
                      }`}
                    >
                      {rank}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="px-3.5 py-2.5 border border-rose-500/50 bg-rose-500/10 rounded-xl font-mono text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <div className="pt-2 space-y-2.5">
              <SystemBracketButton type="submit">
                <ShieldCheck className="w-4 h-4" />
                <span>ACCEPT SYSTEM // AWAKEN</span>
              </SystemBracketButton>

              <button
                type="button"
                onClick={handleQuickDemoAwaken}
                className="w-full py-2.5 font-mono text-[11px] tracking-[0.14em] uppercase border border-white/10 hover:border-white/25 bg-white/[0.03] text-slate-300 hover:text-white rounded-xl transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
                <span>Instant Guest Awakening</span>
              </button>
            </div>
          </form>
        </HudFrame>
      </motion.div>

      <AnimatePresence>
        {verifyStage !== 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-6"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.04, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <HudFrame
                showCrest
                variant={verifyStage === 'arise' ? 'violet' : 'cyan'}
                className="p-6 pt-8 text-center"
              >
                <div
                  className="font-mono text-[11px] tracking-[0.24em] uppercase mb-3"
                  style={{ color: 'var(--sys-accent)' }}
                >
                  {verifyStage === 'scanning' && '[BIOMETRIC MANA SCAN]'}
                  {verifyStage === 'syncing' && '[CALIBRATING PROTOCOL]'}
                  {verifyStage === 'arise' && '[SYSTEM CONTRACT SEALED]'}
                </div>

                <div className="relative mx-auto w-28 h-28 flex items-center justify-center my-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border-2 border-dashed"
                    style={{
                      borderColor:
                        verifyStage === 'arise' ? 'var(--sys-secondary)' : 'var(--sys-accent)',
                    }}
                  />
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center border"
                    style={{
                      borderColor:
                        verifyStage === 'arise' ? 'var(--sys-secondary)' : 'var(--sys-accent)',
                      backgroundColor: 'rgba(var(--sys-accent-rgb), 0.14)',
                    }}
                  >
                    <span className="font-display font-black tracking-widest text-lg text-white">
                      {verifyStage === 'arise' ? 'ARISE' : awakeningRank}
                    </span>
                  </div>
                </div>

                <p className="font-hud text-sm text-slate-200 tracking-wide">
                  {verifyStage === 'scanning' && 'Verifying Hunter vessel resonance...'}
                  {verifyStage === 'syncing' && `Initializing ${awakeningRank}-Rank local profile...`}
                  {verifyStage === 'arise' && 'Welcome, Player. Your growth begins now.'}
                </p>
              </HudFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
