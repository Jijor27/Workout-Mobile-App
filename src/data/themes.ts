import { ThemeId } from '../types/system';

export interface HudThemePreset {
  id: ThemeId;
  name: string;
  subtitle: string;
  bgVoid: string;
  bgCard: string;
  bgSurface: string;
  accent: string;
  accentSecondary: string;
  accentMuted: string;
  swatchGradient: string;
}

export const HUD_THEMES: Record<ThemeId, HudThemePreset> = {
  monarch: {
    id: 'monarch',
    name: 'Shadow Monarch',
    subtitle: 'Midnight Indigo & Violet Aura',
    bgVoid: '#050712',
    bgCard: '#0B1024',
    bgSurface: '#121938',
    accent: '#4F9EFF',
    accentSecondary: '#8A2BE2',
    accentMuted: '#28365F',
    swatchGradient: 'linear-gradient(135deg, #3B82F6 0%, #8A2BE2 100%)',
  },
  dancer: {
    id: 'dancer',
    name: 'Cha Hae-In Gold',
    subtitle: 'Obsidian & Radiant Gold',
    bgVoid: '#0A0804',
    bgCard: '#141008',
    bgSurface: '#1E180C',
    accent: '#F5B041',
    accentSecondary: '#FDE68A',
    accentMuted: '#4A3A1E',
    swatchGradient: 'linear-gradient(135deg, #F59E0B 0%, #FEF08A 100%)',
  },
  cyan: {
    id: 'cyan',
    name: 'System Cyan',
    subtitle: 'Classic Electric System HUD',
    bgVoid: '#05070D',
    bgCard: '#0B0E1B',
    bgSurface: '#0F162B',
    accent: '#00F0FF',
    accentSecondary: '#8A2BE2',
    accentMuted: '#223456',
    swatchGradient: 'linear-gradient(135deg, #00F0FF 0%, #1E6BFF 100%)',
  },
  crimson: {
    id: 'crimson',
    name: 'Red Gate',
    subtitle: 'Crimson Raid & Violet Ember',
    bgVoid: '#0C0508',
    bgCard: '#160A10',
    bgSurface: '#22101A',
    accent: '#FF477E',
    accentSecondary: '#A855F7',
    accentMuted: '#4B2135',
    swatchGradient: 'linear-gradient(135deg, #FF2E63 0%, #A855F7 100%)',
  },
};

export const THEME_LIST: HudThemePreset[] = [
  HUD_THEMES.monarch,
  HUD_THEMES.dancer,
  HUD_THEMES.cyan,
  HUD_THEMES.crimson,
];

function hexToRgbTuple(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export function applyHudTheme(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  const preset = HUD_THEMES[themeId] ?? HUD_THEMES.cyan;
  const root = document.documentElement;
  root.style.setProperty('--sys-void', preset.bgVoid);
  root.style.setProperty('--sys-card', preset.bgCard);
  root.style.setProperty('--sys-surface', preset.bgSurface);
  root.style.setProperty('--sys-accent', preset.accent);
  root.style.setProperty('--sys-accent-rgb', hexToRgbTuple(preset.accent));
  root.style.setProperty('--sys-secondary', preset.accentSecondary);
  root.style.setProperty('--sys-secondary-rgb', hexToRgbTuple(preset.accentSecondary));
  root.style.setProperty('--sys-muted', preset.accentMuted);
}
