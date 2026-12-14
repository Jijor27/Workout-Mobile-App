import { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

export function TripleCrystalCrest({
  variant = 'cyan',
  className = '',
}: {
  variant?: 'cyan' | 'violet' | 'crimson';
  className?: string;
}) {
  const stroke =
    variant === 'violet' ? '#A855F7' : variant === 'crimson' ? '#FF2E63' : '#00F0FF';
  const accent =
    variant === 'violet' ? '#8A2BE2' : variant === 'crimson' ? '#FF2E63' : '#00F0FF';

  return (
    <div className={`flex items-center justify-center pointer-events-none ${className}`}>
      <svg
        width="164"
        height="34"
        viewBox="0 0 164 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_10px_rgba(0,240,255,0.65)]"
        aria-hidden="true"
      >
        {/* Horizontal geometric wing traces */}
        <path
          d="M6 21H52L59 15M158 21H112L105 15"
          stroke={stroke}
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="21" r="2" fill={accent} fillOpacity="0.8" />
        <circle cx="148" cy="21" r="2" fill={accent} fillOpacity="0.8" />

        {/* Left crystal */}
        <path
          d="M64 11L70 21L64 30L58 21L64 11Z"
          fill={accent}
          fillOpacity="0.18"
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path d="M64 14L64 27" stroke={stroke} strokeOpacity="0.55" strokeWidth="1" />

        {/* Center primary diamond crystal */}
        <path
          d="M82 2L91 17L82 32L73 17L82 2Z"
          fill={accent}
          fillOpacity="0.28"
          stroke={stroke}
          strokeWidth="1.8"
        />
        <path
          d="M82 6L87 17L82 28L77 17L82 6Z"
          fill={accent}
          fillOpacity="0.35"
        />
        <circle cx="82" cy="17" r="2.2" fill="#FFFFFF" />

        {/* Right crystal */}
        <path
          d="M100 11L106 21L100 30L94 21L100 11Z"
          fill={accent}
          fillOpacity="0.18"
          stroke={stroke}
          strokeWidth="1.4"
        />
        <path d="M100 14L100 27" stroke={stroke} strokeOpacity="0.55" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function SystemExclamationBadge({
  variant = 'cyan',
  shape = 'square',
}: {
  variant?: 'cyan' | 'violet' | 'crimson';
  shape?: 'square' | 'circle';
}) {
  const palette =
    variant === 'crimson'
      ? 'border-[#FF2E63] text-[#FF2E63] bg-[#FF2E63]/15 shadow-[0_0_14px_rgba(255,46,99,0.5)]'
      : variant === 'violet'
      ? 'border-[#8A2BE2] text-[#C084FC] bg-[#8A2BE2]/20 shadow-[0_0_14px_rgba(138,43,226,0.5)]'
      : 'border-[#00F0FF] text-[#00F0FF] bg-[#00F0FF]/15 shadow-[0_0_14px_rgba(0,240,255,0.55)]';

  return (
    <span
      className={`relative inline-flex items-center justify-center w-7 h-7 font-mono font-extrabold text-sm border shrink-0 ${
        shape === 'circle' ? 'rounded-full' : 'rounded-[3px]'
      } ${palette}`}
      aria-hidden="true"
    >
      <span className="leading-none">!</span>
      <span
        className={`absolute inset-0.5 border opacity-40 pointer-events-none ${
          shape === 'circle' ? 'rounded-full' : 'rounded-[1px]'
        } ${
          variant === 'crimson'
            ? 'border-[#FF2E63]'
            : variant === 'violet'
            ? 'border-[#8A2BE2]'
            : 'border-[#00F0FF]'
        }`}
      />
    </span>
  );
}

export function HudFrame({
  children,
  variant = 'cyan',
  showCrest = false,
  className = '',
}: {
  children: ReactNode;
  variant?: 'cyan' | 'violet' | 'crimson';
  showCrest?: boolean;
  className?: string;
}) {
  const panelClass =
    variant === 'violet'
      ? 'hud-panel-shadow hud-brackets hud-brackets-shadow'
      : variant === 'crimson'
      ? 'hud-panel-danger hud-brackets hud-brackets-danger'
      : 'hud-panel hud-brackets';

  return (
    <div className={`${panelClass} rounded-[4px] ${className}`}>
      {showCrest && (
        <div className="absolute -top-[18px] left-1/2 -translate-x-1/2 z-10">
          <TripleCrystalCrest variant={variant} />
        </div>
      )}
      {/* Subtle inner corner crystal facets */}
      <span
        className={`pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 border-t border-r opacity-60 ${
          variant === 'violet'
            ? 'border-[#8A2BE2]'
            : variant === 'crimson'
            ? 'border-[#FF2E63]'
            : 'border-[#00F0FF]'
        }`}
      />
      <span
        className={`pointer-events-none absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l opacity-60 ${
          variant === 'violet'
            ? 'border-[#8A2BE2]'
            : variant === 'crimson'
            ? 'border-[#FF2E63]'
            : 'border-[#00F0FF]'
        }`}
      />
      {children}
    </div>
  );
}

interface SystemBracketButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'cyan' | 'violet' | 'crimson';
  children: ReactNode;
  fullWidth?: boolean;
}

export function SystemBracketButton({
  variant = 'cyan',
  children,
  fullWidth = true,
  className = '',
  disabled,
  ...rest
}: SystemBracketButtonProps) {
  const styles =
    variant === 'violet'
      ? 'border-[#8A2BE2] bg-gradient-to-r from-[#1A1038] via-[#281658] to-[#1A1038] text-[#E9D5FF] shadow-shadow-glow hover:border-[#A855F7]'
      : variant === 'crimson'
      ? 'border-[#FF2E63] bg-gradient-to-r from-[#2A0B18] via-[#451126] to-[#2A0B18] text-[#FFE4EC] shadow-crimson-glow hover:border-[#FF5C85]'
      : 'border-[#00F0FF] bg-gradient-to-r from-[#0B1B36] via-[#0F2A4D] to-[#0B1B36] text-[#E6FFFF] shadow-system-strong hover:from-[#0E2548] hover:via-[#143A68] hover:to-[#0E2548]';

  const bracketColor =
    variant === 'violet'
      ? 'border-[#C084FC]'
      : variant === 'crimson'
      ? 'border-[#FF2E63]'
      : 'border-[#00F0FF]';

  return (
    <motion.div
      whileTap={disabled ? undefined : { scale: 0.985 }}
      className={fullWidth ? 'w-full' : 'inline-block'}
    >
      <button
        disabled={disabled}
        className={`group relative overflow-hidden border px-5 py-3.5 font-display font-bold tracking-[0.2em] uppercase text-xs sm:text-sm rounded-[3px] transition-all ${
          fullWidth ? 'w-full' : ''
        } ${
          disabled
            ? 'border-[#223456] bg-[#0B0E1B]/80 text-[#223456] cursor-not-allowed shadow-none'
            : styles
        } ${className}`}
        {...rest}
      >
        {/* Animated shimmer sweep */}
        {!disabled && (
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#00F0FF]/20 to-transparent animate-shimmer-sweep" />
        )}

        {/* Futuristic outer-corner bracket ticks */}
        <span
          className={`pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 ${
            disabled ? 'border-[#223456]' : bracketColor
          }`}
        />
        <span
          className={`pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 ${
            disabled ? 'border-[#223456]' : bracketColor
          }`}
        />
        <span
          className={`pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 ${
            disabled ? 'border-[#223456]' : bracketColor
          }`}
        />
        <span
          className={`pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 ${
            disabled ? 'border-[#223456]' : bracketColor
          }`}
        />

        <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
          {children}
        </span>
      </button>
    </motion.div>
  );
}

const PARTICLES = [
  { left: '8%', top: '82%', size: 3, delay: '0s', duration: '8s', violet: false },
  { left: '19%', top: '65%', size: 2, delay: '1.4s', duration: '10s', violet: true },
  { left: '34%', top: '88%', size: 3, delay: '2.6s', duration: '9s', violet: false },
  { left: '49%', top: '74%', size: 2, delay: '0.8s', duration: '11s', violet: false },
  { left: '66%', top: '84%', size: 3, delay: '3.1s', duration: '8.5s', violet: true },
  { left: '78%', top: '68%', size: 2, delay: '1.9s', duration: '10.5s', violet: false },
  { left: '91%', top: '79%', size: 3, delay: '4.2s', duration: '9.5s', violet: false },
];

export function HudAmbientBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Delicate cyan grid */}
      <div className="absolute inset-0 hud-grid-bg opacity-80" />

      {/* Energy wisps */}
      <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-[#00F0FF]/10 blur-[90px] animate-wisp-drift" />
      <div
        className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-[#8A2BE2]/15 blur-[100px] animate-wisp-drift"
        style={{ animationDelay: '3s' }}
      />
      <div
        className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full bg-[#00F0FF]/8 blur-[85px] animate-wisp-drift"
        style={{ animationDelay: '6s' }}
      />

      {/* Floating mana particles */}
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="absolute rounded-full animate-float-particle"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            backgroundColor: p.violet ? '#8A2BE2' : '#00F0FF',
            boxShadow: p.violet
              ? '0 0 10px rgba(138, 43, 226, 0.9)'
              : '0 0 10px rgba(0, 240, 255, 0.95)',
          }}
        />
      ))}

      {/* Subtle scanlines */}
      <div className="absolute inset-0 hud-scanlines" />
    </div>
  );
}
