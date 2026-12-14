/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        system: {
          void: '#05070D',
          card: '#0B0E1B',
          surface: '#0F1326',
          navy: '#121832',
          dim: '#223456',
          cyan: '#00F0FF',
          electric: '#38E8FF',
          blue: '#1E6BFF',
          violet: '#8A2BE2',
          shadow: '#A855F7',
          crimson: '#FF2E63',
          gold: '#F59E0B',
          emerald: '#10B981',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'Rajdhani', 'sans-serif'],
        hud: ['Rajdhani', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Space Mono', 'monospace'],
        space: ['Space Mono', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'system-glow': '0 0 18px rgba(0, 240, 255, 0.34), inset 0 0 14px rgba(0, 240, 255, 0.1)',
        'system-strong': '0 0 30px rgba(0, 240, 255, 0.55), inset 0 0 18px rgba(0, 240, 255, 0.2)',
        'shadow-glow': '0 0 24px rgba(138, 43, 226, 0.45), inset 0 0 14px rgba(138, 43, 226, 0.18)',
        'crimson-glow': '0 0 24px rgba(255, 46, 99, 0.45), inset 0 0 14px rgba(255, 46, 99, 0.16)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.4s ease-in-out infinite',
        'float-particle': 'floatParticle 9s ease-in-out infinite',
        'wisp-drift': 'wispDrift 14s ease-in-out infinite',
        'shimmer-sweep': 'shimmerSweep 3.2s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.78', filter: 'drop-shadow(0 0 6px rgba(0, 240, 255, 0.45))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 16px rgba(0, 240, 255, 0.92))' },
        },
        floatParticle: {
          '0%': { transform: 'translateY(0px) translateX(0px) scale(0.9)', opacity: '0.15' },
          '50%': { transform: 'translateY(-28px) translateX(8px) scale(1.15)', opacity: '0.7' },
          '100%': { transform: 'translateY(-56px) translateX(-4px) scale(0.85)', opacity: '0' },
        },
        wispDrift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)', opacity: '0.28' },
          '50%': { transform: 'translate3d(14px, -16px, 0) scale(1.08)', opacity: '0.48' },
        },
        shimmerSweep: {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '100%': { transform: 'translateX(220%) skewX(-18deg)' },
        },
      },
    },
  },
  plugins: [],
};
