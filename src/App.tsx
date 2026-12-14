import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Compass,
  Download,
  Palette,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  HudAmbientBackdrop,
  HudFrame,
  SystemBracketButton,
} from './components/HudPrimitives';
import { ActiveDungeonScreen } from './components/screens/ActiveDungeonScreen';
import { HunterAuthScreen } from './components/screens/HunterAuthScreen';
import { HunterStatusScreen } from './components/screens/HunterStatusScreen';
import { PlayerCalibrationScreen } from './components/screens/PlayerCalibrationScreen';
import { QuestEngineScreen } from './components/screens/QuestEngineScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { SystemProvider, useSystem } from './context/SystemContext';
import { THEME_LIST } from './data/themes';
import { ScreenId } from './types/system';
import { feedbackEngine } from './utils/feedback';

const NAV_ITEMS: Array<{
  id: Exclude<ScreenId, 'auth'>;
  label: string;
  icon: typeof SlidersHorizontal;
}> = [
  { id: 'calibration', label: 'Calibrate', icon: SlidersHorizontal },
  { id: 'quest', label: 'Quest', icon: Compass },
  { id: 'dungeon', label: 'Train', icon: Swords },
  { id: 'status', label: 'Status', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function SystemShell() {
  const {
    state,
    lastRewardSummary,
    clearRewardSummary,
    setActiveScreen,
    setTheme,
    toggleSound,
  } = useSystem();

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showThemeBar, setShowThemeBar] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  async function handleInstallPwa() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }

  const showChrome = state.activeScreen !== 'auth';
  const activeThemeId = state.hunter.theme ?? 'monarch';

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col">
      <HudAmbientBackdrop />

      {/* Clean Minimal Top Header + Quick Theme Bar */}
      {showChrome && (
        <header
          className="sticky top-0 z-30 backdrop-blur-xl border-b border-white/10"
          style={{ backgroundColor: 'rgba(5, 7, 18, 0.78)' }}
        >
          <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-8 h-8 rounded-lg border flex items-center justify-center font-display text-sm font-black shrink-0"
                style={{
                  borderColor: 'var(--sys-accent)',
                  color: 'var(--sys-accent)',
                  backgroundColor: 'rgba(var(--sys-accent-rgb), 0.12)',
                  boxShadow: '0 0 14px rgba(var(--sys-accent-rgb), 0.25)',
                }}
              >
                {state.hunter.rank}
              </div>
              <div className="min-w-0">
                <div className="font-display text-xs font-extrabold tracking-[0.16em] text-white truncate">
                  SYSTEM <span style={{ color: 'var(--sys-accent)' }}>//</span> ARISE
                </div>
                <div className="font-mono text-[10px] text-slate-400 truncate">
                  {state.auth.codename} · LV.{state.hunter.level}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {installPrompt && (
                <button
                  type="button"
                  onClick={() => void handleInstallPwa()}
                  style={{
                    borderColor: 'var(--sys-accent)',
                    color: 'var(--sys-accent)',
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border bg-white/5 font-mono text-[10px] font-bold rounded-lg"
                >
                  <Download className="w-3 h-3" />
                  <span>INSTALL</span>
                </button>
              )}

              {/* Quick Theme Color Bar Toggle */}
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  setShowThemeBar((v) => !v);
                }}
                aria-label="Change aura color theme"
                title="Change color theme"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-white/15 bg-white/5 hover:border-white/30 rounded-lg transition-colors"
              >
                <Palette className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
                <span className="font-mono text-[10px] text-slate-200 hidden sm:inline">
                  AURA
                </span>
              </button>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={state.hunter.soundEnabled ? 'Mute sound' : 'Enable sound'}
                className="p-2 border border-white/15 bg-white/5 hover:border-white/30 text-slate-200 rounded-lg transition-colors"
              >
                {state.hunter.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
            </div>
          </div>

          {/* Expandable Quick Color Bar */}
          <AnimatePresence>
            {showThemeBar && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-white/10"
              >
                <div className="max-w-lg mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                    THEME AURA
                  </span>
                  <div className="flex items-center gap-2">
                    {THEME_LIST.map((t) => {
                      const selected = activeThemeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setTheme(t.id);
                            setShowThemeBar(false);
                          }}
                          title={t.name}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono transition-all ${
                            selected
                              ? 'border-white/60 bg-white/10 text-white'
                              : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ background: t.swatchGradient }}
                          />
                          <span className="hidden xs:inline">{t.name.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      )}

      {/* Main Mobile-First Viewport */}
      <main
        className={`relative z-10 flex-1 w-full max-w-lg mx-auto px-4 ${
          showChrome ? 'pb-24' : 'pb-6'
        }`}
      >
        {state.activeScreen === 'auth' && <HunterAuthScreen />}
        {state.activeScreen === 'calibration' && <PlayerCalibrationScreen />}
        {state.activeScreen === 'quest' && <QuestEngineScreen />}
        {state.activeScreen === 'dungeon' && <ActiveDungeonScreen />}
        {state.activeScreen === 'status' && <HunterStatusScreen />}
        {state.activeScreen === 'settings' && <SettingsScreen />}
      </main>

      {/* Sleek Bottom Mobile Navigation Bar */}
      {showChrome && (
        <nav
          aria-label="Primary HUD Navigation"
          className="fixed bottom-0 inset-x-0 z-30 backdrop-blur-xl border-t border-white/10 pb-safe"
          style={{ backgroundColor: 'rgba(5, 7, 18, 0.88)' }}
        >
          <div className="max-w-lg mx-auto grid grid-cols-5 gap-1 px-2 pt-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = state.activeScreen === item.id;
              const hasLiveDungeon = item.id === 'dungeon' && Boolean(state.activeDungeon);
              const hasAlert =
                item.id === 'status' &&
                (state.dailyQuest.penaltyZoneActive ||
                  (state.dailyQuest.completed && !state.dailyQuest.rewardClaimed));

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  style={
                    active
                      ? {
                          color: 'var(--sys-accent)',
                          backgroundColor: 'rgba(var(--sys-accent-rgb), 0.12)',
                          borderColor: 'rgba(var(--sys-accent-rgb), 0.4)',
                        }
                      : undefined
                  }
                  className={`relative flex flex-col items-center justify-center py-2 rounded-xl border transition-all ${
                    active ? '' : 'text-slate-400 hover:text-slate-200 border-transparent'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-4 h-4" />
                    {hasLiveDungeon && (
                      <span
                        className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full animate-pulse"
                        style={{ backgroundColor: 'var(--sys-accent)' }}
                      />
                    )}
                    {hasAlert && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#FF2E63] animate-pulse" />
                    )}
                  </div>
                  <span className="font-display text-[9px] tracking-wider uppercase mt-1">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* ARISE / DUNGEON CLEAR CELEBRATION MODAL */}
      <AnimatePresence>
        {lastRewardSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <HudFrame showCrest variant="violet" className="p-6 pt-8 text-center">
                <div
                  className="font-mono text-[10px] tracking-[0.26em] uppercase"
                  style={{ color: 'var(--sys-accent)' }}
                >
                  [DUNGEON CONQUERED // ARISE]
                </div>
                <h2 className="font-display text-2xl font-black text-white shadow-title-glow mt-1.5">
                  QUEST COMPLETE
                </h2>
                <p className="text-xs font-mono text-slate-300 mt-1">
                  {lastRewardSummary.dungeonTitle} · {lastRewardSummary.completionRate}% Sync
                </p>

                <div className="my-4 p-4 bg-black/45 border border-white/15 rounded-xl space-y-2">
                  <div
                    className="font-mono text-lg font-extrabold system-title-glow"
                    style={{ color: 'var(--sys-accent)' }}
                  >
                    +{lastRewardSummary.xpEarned} EXP GAINED
                  </div>
                  <div className="text-xs font-mono text-slate-300">
                    Sets Completed: {lastRewardSummary.setsCompleted} /{' '}
                    {lastRewardSummary.totalSets}
                  </div>
                  {(lastRewardSummary.leveledUp || lastRewardSummary.rankedUp) && (
                    <div className="pt-1.5 border-t border-white/10 font-display text-xs text-white">
                      LEVEL UP! LV.{lastRewardSummary.newLevel} ·{' '}
                      {lastRewardSummary.newRank}-RANK
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2 mb-5">
                  {(
                    Object.entries(lastRewardSummary.statGains) as Array<[string, number]>
                  ).map(([stat, val]) => (
                    <div
                      key={stat}
                      className="bg-black/40 border border-white/10 rounded-lg py-2"
                    >
                      <div
                        className="font-display text-[10px]"
                        style={{ color: 'var(--sys-accent)' }}
                      >
                        {stat}
                      </div>
                      <div className="font-mono text-xs font-bold text-white">+{val}</div>
                    </div>
                  ))}
                </div>

                <SystemBracketButton variant="violet" onClick={clearRewardSummary}>
                  <Sparkles className="w-4 h-4" />
                  <span>CONFIRM STATUS</span>
                </SystemBracketButton>
              </HudFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function App() {
  return (
    <SystemProvider>
      <SystemShell />
    </SystemProvider>
  );
}

export default App;
