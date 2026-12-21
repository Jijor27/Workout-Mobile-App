import { ButtonHTMLAttributes, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { feedbackEngine } from '../utils/feedback';

export function TripleCrystalCrest({
  variant = 'cyan',
  className = '',
}: {
  variant?: 'cyan' | 'violet' | 'crimson';
  className?: string;
}) {
  const stroke =
    variant === 'violet'
      ? 'var(--sys-secondary)'
      : variant === 'crimson'
      ? '#FF2E63'
      : 'var(--sys-accent)';

  return (
    <div className={`flex items-center justify-center pointer-events-none ${className}`}>
      <svg
        width="136"
        height="26"
        viewBox="0 0 164 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 0 8px rgba(var(--sys-accent-rgb), 0.55))' }}
        aria-hidden="true"
      >
        <path
          d="M12 21H54L60 15M152 21H110L104 15"
          stroke={stroke}
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M65 12L70 21L65 29L60 21L65 12Z"
          fill={stroke}
          fillOpacity="0.2"
          stroke={stroke}
          strokeWidth="1.3"
        />
        <path
          d="M82 3L90 17L82 31L74 17L82 3Z"
          fill={stroke}
          fillOpacity="0.28"
          stroke={stroke}
          strokeWidth="1.6"
        />
        <circle cx="82" cy="17" r="2" fill="#FFFFFF" />
        <path
          d="M99 12L104 21L99 29L94 21L99 12Z"
          fill={stroke}
          fillOpacity="0.2"
          stroke={stroke}
          strokeWidth="1.3"
        />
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
  const style =
    variant === 'crimson'
      ? {
          borderColor: '#FF2E63',
          color: '#FF2E63',
          backgroundColor: 'rgba(255,46,99,0.14)',
        }
      : variant === 'violet'
      ? {
          borderColor: 'var(--sys-secondary)',
          color: 'var(--sys-secondary)',
          backgroundColor: 'rgba(var(--sys-secondary-rgb), 0.16)',
        }
      : {
          borderColor: 'var(--sys-accent)',
          color: 'var(--sys-accent)',
          backgroundColor: 'rgba(var(--sys-accent-rgb), 0.14)',
        };

  return (
    <span
      style={style}
      className={`inline-flex items-center justify-center w-6 h-6 font-mono font-extrabold text-xs border shrink-0 ${
        shape === 'circle' ? 'rounded-full' : 'rounded-md'
      }`}
      aria-hidden="true"
    >
      !
    </span>
  );
}

/**
 * Standard cards render minimal 1px translucent borders (`hud-panel`).
 * Ornate triple-crystal crest + corner brackets are applied ONLY when `showCrest` or `ornate` is true.
 */
export function HudFrame({
  children,
  variant = 'cyan',
  showCrest = false,
  ornate = false,
  className = '',
}: {
  children: ReactNode;
  variant?: 'cyan' | 'violet' | 'crimson';
  showCrest?: boolean;
  ornate?: boolean;
  className?: string;
}) {
  const useOrnate = showCrest || ornate;

  const panelClass =
    variant === 'violet'
      ? useOrnate
        ? 'hud-panel-shadow hud-brackets hud-brackets-shadow'
        : 'hud-panel-shadow'
      : variant === 'crimson'
      ? useOrnate
        ? 'hud-panel-danger hud-brackets hud-brackets-danger'
        : 'hud-panel-danger'
      : useOrnate
      ? 'hud-panel-ornate hud-brackets'
      : 'hud-panel';

  return (
    <div className={`${panelClass} rounded-2xl ${className}`}>
      {showCrest && (
        <div className="absolute -top-[14px] left-1/2 -translate-x-1/2 z-10">
          <TripleCrystalCrest variant={variant} />
        </div>
      )}
      {children}
    </div>
  );
}

interface SystemBracketButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'cyan' | 'violet' | 'crimson';
  children: ReactNode;
  fullWidth?: boolean;
  size?: 'md' | 'lg';
}

export function SystemBracketButton({
  variant = 'cyan',
  children,
  fullWidth = true,
  size = 'md',
  className = '',
  disabled,
  ...rest
}: SystemBracketButtonProps) {
  const activeStyle =
    variant === 'violet'
      ? {
          borderColor: 'var(--sys-secondary)',
          background:
            'linear-gradient(135deg, rgba(var(--sys-secondary-rgb), 0.34), rgba(var(--sys-accent-rgb), 0.16))',
          boxShadow: '0 8px 26px rgba(var(--sys-secondary-rgb), 0.28)',
          color: '#FFFFFF',
        }
      : variant === 'crimson'
      ? {
          borderColor: '#FF2E63',
          background: 'linear-gradient(135deg, rgba(255,46,99,0.28), rgba(138,43,226,0.18))',
          boxShadow: '0 8px 24px rgba(255,46,99,0.28)',
          color: '#FFE4EC',
        }
      : {
          borderColor: 'var(--sys-accent)',
          background:
            'linear-gradient(135deg, rgba(var(--sys-accent-rgb), 0.22), rgba(var(--sys-secondary-rgb), 0.22))',
          boxShadow: '0 8px 26px rgba(var(--sys-accent-rgb), 0.24)',
          color: '#FFFFFF',
        };

  return (
    <motion.div
      whileTap={disabled ? undefined : { scale: 0.985 }}
      className={fullWidth ? 'w-full' : 'inline-block'}
    >
      <button
        disabled={disabled}
        style={disabled ? undefined : activeStyle}
        className={`group relative overflow-hidden border px-5 ${
          size === 'lg' ? 'min-h-[52px] py-3.5' : 'min-h-[48px] py-3'
        } font-display font-bold tracking-[0.14em] uppercase text-xs sm:text-sm rounded-xl transition-all ${
          fullWidth ? 'w-full' : ''
        } ${
          disabled
            ? 'border-white/10 bg-white/[0.03] text-slate-500 cursor-not-allowed'
            : 'hover:brightness-110'
        } ${className}`}
        {...rest}
      >
        {!disabled && (
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-shimmer-sweep" />
        )}
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </button>
    </motion.div>
  );
}

/**
 * Clean slide-up BottomSheet for secondary scientific info, form cues, and settings modals.
 */
export function BottomSheet({
  isOpen,
  onClose,
  title,
  eyebrow,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            feedbackEngine.playClick();
            onClose();
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#05070D]/80 backdrop-blur-md p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-cyan-500/25 bg-[#0B1120] p-5 pb-safe max-h-[85vh] overflow-y-auto shadow-2xl"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="min-w-0">
                {eyebrow && (
                  <div
                    className="font-mono text-[10px] tracking-[0.2em] uppercase"
                    style={{ color: 'var(--sys-accent)' }}
                  >
                    {eyebrow}
                  </div>
                )}
                <h3 className="font-display text-base font-extrabold text-white truncate mt-0.5">
                  {title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  onClose();
                }}
                aria-label="Close sheet"
                className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="pt-4 space-y-4">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const PARTICLES = [
  { left: '12%', top: '78%', size: 2.5, delay: '0s', duration: '9s', secondary: false },
  { left: '28%', top: '64%', size: 2, delay: '1.8s', duration: '11s', secondary: true },
  { left: '54%', top: '84%', size: 2.5, delay: '2.9s', duration: '10s', secondary: false },
  { left: '76%', top: '72%', size: 2, delay: '1.1s', duration: '12s', secondary: true },
  { left: '89%', top: '80%', size: 2.5, delay: '3.6s', duration: '9.5s', secondary: false },
];

export function HudAmbientBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      <div className="absolute inset-0 hud-grid-bg opacity-65" />

      <div
        className="absolute -top-24 -left-20 w-80 h-80 rounded-full blur-[110px] animate-wisp-drift"
        style={{ backgroundColor: 'rgba(var(--sys-accent-rgb), 0.14)' }}
      />
      <div
        className="absolute top-1/3 -right-24 w-80 h-80 rounded-full blur-[110px] animate-wisp-drift"
        style={{
          backgroundColor: 'rgba(var(--sys-secondary-rgb), 0.16)',
          animationDelay: '3s',
        }}
      />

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
            backgroundColor: p.secondary ? 'var(--sys-secondary)' : 'var(--sys-accent)',
            boxShadow: p.secondary
              ? '0 0 8px rgba(var(--sys-secondary-rgb), 0.8)'
              : '0 0 8px rgba(var(--sys-accent-rgb), 0.85)',
          }}
        />
      ))}
    </div>
  );
}
