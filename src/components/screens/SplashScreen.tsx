import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { HudFrame } from '../HudPrimitives';
import { useSystem } from '../../context/SystemContext';

export function SplashScreen() {
  const { finishSplash } = useSystem();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      finishSplash();
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [finishSplash]);

  return (
    <div
      onClick={finishSplash}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') finishSplash();
      }}
      className="min-h-screen flex flex-col items-center justify-center px-5 py-8 cursor-pointer select-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-sm"
      >
        <HudFrame showCrest ornate variant="cyan" className="p-8 pt-10 text-center overflow-hidden">
          <div className="relative">
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 120, opacity: [0, 0.75, 0] }}
              transition={{ duration: 1.15, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-x-0 h-[2px] bg-[#00F0FF] shadow-[0_0_18px_#00F0FF]"
            />

            <div className="font-mono text-[10px] tracking-[0.28em] text-[#00F0FF] uppercase">
              [ SYSTEM // INITIALIZING ]
            </div>

            <h1 className="font-display text-4xl font-black tracking-[0.16em] text-white mt-3 system-title-glow">
              <span className="text-[#00F0FF]">RE</span>AWAKEN
            </h1>

            <p className="font-mono text-[11px] tracking-[0.18em] text-slate-400 uppercase mt-2">
              Workout Personal AI Trainer
            </p>

            <div className="mt-7 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.15, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-[#00F0FF] to-[#8A2BE2]"
                style={{ boxShadow: '0 0 12px #00F0FF' }}
              />
            </div>

            <div className="mt-3 font-mono text-[10px] text-slate-500 tracking-[0.2em]">
              ARISE PROTOCOL ENGAGED
            </div>
          </div>
        </HudFrame>
      </motion.div>
    </div>
  );
}
