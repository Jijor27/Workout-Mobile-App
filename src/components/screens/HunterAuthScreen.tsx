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
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-6 px-1">
      {/* Brand Lockup */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] border border-[#00F0FF]/40 bg-[#0F1326]/90 font-mono text-[10px] tracking-[0.28em] text-[#00F0FF] uppercase mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
          PLAYER SYSTEM INTERFACE v2.4
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-[0.2em] text-white system-title-glow">
          SYSTEM <span className="text-[#00F0FF]">//</span>{' '}
          <span className="text-[#C084FC] shadow-title-glow">ARISE</span>
        </h1>
        <p className="font-hud text-xs sm:text-sm tracking-wider text-slate-400 mt-1">
          Home-Priority Scientific Hypertrophy &amp; Hunter Conditioning OS
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md"
      >
        <HudFrame showCrest variant="cyan" className="p-5 sm:p-6 pt-7">
          {/* Header Banner */}
          <div className="border border-[#00F0FF]/45 bg-[#121832]/90 px-3.5 py-2.5 rounded-[3px] flex items-center gap-3 mb-5 shadow-[0_0_16px_rgba(0,240,255,0.16)]">
            <SystemExclamationBadge variant="cyan" shape="square" />
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#00F0FF]/80 uppercase">
                AUTHENTICATION GATE
              </div>
              <h2 className="font-display text-xs sm:text-sm font-bold tracking-[0.14em] text-white truncate">
                [SYSTEM NOTICE]: HUNTER AWAKENING
              </h2>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5 bg-[#05070D]/60 border-l-2 border-[#00F0FF] pl-3 py-1.5">
            You have acquired the qualifications to become a{' '}
            <span className="text-[#00F0FF] font-semibold">Player</span>. Synchronize your
            vessel credentials and initial Awakening Rank to unlock calibration.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email / Codename */}
            <div>
              <label
                htmlFor="hunter-codename"
                className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#00F0FF] uppercase mb-1.5"
              >
                <span>EMAIL / CODENAME</span>
                <span className="text-[10px] text-slate-400">HUNTER ID</span>
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-[#00F0FF]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hunter-codename"
                  type="text"
                  value={codenameOrEmail}
                  onChange={(e) => {
                    setCodenameOrEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="SUNG-JINWOO or hunter@system.io"
                  className="w-full bg-[#05070D]/90 border border-[#223456] focus:border-[#00F0FF] focus:shadow-[0_0_12px_rgba(0,240,255,0.28)] pl-9 pr-3 py-2.5 text-sm font-mono text-white placeholder:text-slate-600 rounded-[3px] focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="hunter-passkey"
                className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#00F0FF] uppercase mb-1.5"
              >
                <span>PASSWORD</span>
                <span className="text-[10px] text-slate-400">ENCRYPTED KEY</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#00F0FF]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hunter-passkey"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="••••••••"
                  className="w-full bg-[#05070D]/90 border border-[#223456] focus:border-[#00F0FF] focus:shadow-[0_0_12px_rgba(0,240,255,0.28)] pl-9 pr-10 py-2.5 text-sm font-mono text-white placeholder:text-slate-600 rounded-[3px] focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => {
                    feedbackEngine.playClick();
                    setShowPassword((v) => !v);
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#00F0FF] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Awakening Rank */}
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#00F0FF] uppercase mb-1.5">
                <span>AWAKENING RANK</span>
                <span className="text-[10px] text-[#C084FC]">
                  {RANK_META[awakeningRank].label}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {RANK_LADDER.map((rank) => {
                  const active = awakeningRank === rank;
                  const isHighRank = rank === 'A' || rank === 'S';
                  return (
                    <button
                      key={rank}
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setAwakeningRank(rank);
                      }}
                      className={`py-2 font-display text-xs font-bold rounded-[3px] border transition-all ${
                        active
                          ? isHighRank
                            ? 'border-[#8A2BE2] bg-[#8A2BE2]/25 text-[#E9D5FF] shadow-[0_0_14px_rgba(138,43,226,0.55)]'
                            : 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF] shadow-[0_0_14px_rgba(0,240,255,0.45)]'
                          : 'border-[#223456] bg-[#0B0E1B] text-[#607B9F] hover:border-[#00F0FF]/40 hover:text-slate-200'
                      }`}
                    >
                      {rank}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="px-3 py-2 border border-[#FF2E63]/60 bg-[#FF2E63]/10 rounded-[3px] font-mono text-xs text-[#FF85A1]">
                [!] {errorMsg}
              </div>
            )}

            <div className="pt-1 space-y-2.5">
              <SystemBracketButton type="submit" variant="cyan">
                <ShieldCheck className="w-4 h-4 text-[#00F0FF]" />
                <span>ACCEPT SYSTEM // AWAKEN</span>
              </SystemBracketButton>

              <button
                type="button"
                onClick={handleQuickDemoAwaken}
                className="w-full py-2 font-mono text-[11px] tracking-[0.18em] uppercase border border-[#223456] hover:border-[#8A2BE2]/70 bg-[#0B0E1B]/70 text-slate-300 hover:text-[#E9D5FF] rounded-[3px] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#8A2BE2]" />
                <span>Instant Guest Awakening (Demo Mode)</span>
              </button>
            </div>
          </form>
        </HudFrame>
      </motion.div>

      {/* Custom "ARISE" System Verification Animation Overlay */}
      <AnimatePresence>
        {verifyStage !== 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/92 backdrop-blur-md p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.05, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <HudFrame
                showCrest
                variant={verifyStage === 'arise' ? 'violet' : 'cyan'}
                className="p-6 pt-8 text-center overflow-hidden"
              >
                <div className="font-mono text-[11px] tracking-[0.26em] text-[#00F0FF] uppercase mb-3">
                  {verifyStage === 'scanning' && '[BIOMETRIC MANA SCAN]'}
                  {verifyStage === 'syncing' && '[CALIBRATING PROTOCOL]'}
                  {verifyStage === 'arise' && '[SYSTEM CONTRACT SEALED]'}
                </div>

                {/* Animated scanner ring */}
                <div className="relative mx-auto w-28 h-28 flex items-center justify-center my-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
                    className={`absolute inset-0 rounded-full border-2 border-dashed ${
                      verifyStage === 'arise'
                        ? 'border-[#8A2BE2]'
                        : 'border-[#00F0FF]'
                    }`}
                  />
                  <motion.div
                    animate={{ scale: [0.92, 1.08, 0.92] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className={`w-20 h-20 rounded-full flex items-center justify-center border ${
                      verifyStage === 'arise'
                        ? 'border-[#C084FC] bg-[#8A2BE2]/25 shadow-[0_0_32px_rgba(138,43,226,0.85)]'
                        : 'border-[#00F0FF] bg-[#00F0FF]/15 shadow-[0_0_26px_rgba(0,240,255,0.65)]'
                    }`}
                  >
                    <span
                      className={`font-display font-black tracking-widest ${
                        verifyStage === 'arise'
                          ? 'text-xl text-[#E9D5FF] shadow-title-glow'
                          : 'text-lg text-[#00F0FF] system-title-glow'
                      }`}
                    >
                      {verifyStage === 'arise' ? 'ARISE' : awakeningRank}
                    </span>
                  </motion.div>
                </div>

                <div className="h-1.5 bg-[#05070D] border border-[#223456] rounded-full overflow-hidden my-4">
                  <motion.div
                    initial={{ width: '10%' }}
                    animate={{
                      width:
                        verifyStage === 'scanning'
                          ? '38%'
                          : verifyStage === 'syncing'
                          ? '74%'
                          : '100%',
                    }}
                    transition={{ duration: 0.45 }}
                    className={`h-full ${
                      verifyStage === 'arise'
                        ? 'bg-gradient-to-r from-[#00F0FF] via-[#8A2BE2] to-[#C084FC]'
                        : 'bg-gradient-to-r from-[#1E6BFF] to-[#00F0FF]'
                    }`}
                  />
                </div>

                <p className="font-hud text-sm text-slate-200 tracking-wide">
                  {verifyStage === 'scanning' && 'Verifying Hunter vessel resonance...'}
                  {verifyStage === 'syncing' &&
                    `Registering ${awakeningRank}-Rank Awakening Profile...`}
                  {verifyStage === 'arise' && 'Welcome, Player. Your Shadow Growth begins now.'}
                </p>
              </HudFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
