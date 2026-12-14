import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Compass,
  Download,
  Lock,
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
import { SystemProvider, useSystem } from './context/SystemContext';
import { ScreenId } from './types/system';

const NAV_ITEMS: Array<{
  id: Exclude<ScreenId, 'auth'>;
  label: string;
  icon: typeof SlidersHorizontal;
}> = [
  { id: 'calibration', label: 'Calibrate', icon: SlidersHorizontal },
  { id: 'quest', label: 'Quest', icon: Compass },
  { id: 'dungeon', label: 'Dungeon', icon: Swords },
  { id: 'status', label: 'Status', icon: Activity },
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
    lockToAuthScreen,
    toggleSound,
  } = useSystem();

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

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

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col">
      <HudAmbientBackdrop />

      {/* Top Mobile HUD Status Bar */}
      {showChrome && (
        <header className="sticky top-0 z-30 backdrop-blur-md bg-[#05070D]/85 border-b border-[#00F0FF]/25">
          <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-[2px] border border-[#00F0FF] bg-[#0F1326] flex items-center justify-center font-display text-xs font-black text-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.4)] shrink-0">
                {state.hunter.rank}
              </div>
              <div className="min-w-0">
                <div className="font-display text-xs font-extrabold tracking-[0.18em] text-white truncate">
                  SYSTEM <span className="text-[#00F0FF]">//</span> ARISE
                </div>
                <div className="font-mono text-[10px] text-slate-400 truncate">
                  {state.auth.codename} • LV.{state.hunter.level}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {installPrompt && (
                <button
                  type="button"
                  onClick={() => void handleInstallPwa()}
                  className="inline-flex items-center gap-1 px-2 py-1.5 border border-[#00F0FF]/70 bg-[#00F0FF]/15 text-[#00F0FF] font-mono text-[10px] font-bold rounded-[2px] hover:bg-[#00F0FF]/25 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>INSTALL</span>
                </button>
              )}
              <button
                type="button"
                onClick={toggleSound}
                aria-label={state.hunter.soundEnabled ? 'Mute sound' : 'Enable sound'}
                className="p-2 border border-[#223456] hover:border-[#00F0FF]/60 bg-[#0B0E1B] text-[#00F0FF] rounded-[2px] transition-colors"
              >
                {state.hunter.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
              <button
                type="button"
                onClick={lockToAuthScreen}
                title="Switch Hunter / Awakening Gate"
                aria-label="Open Awakening Gate"
                className="p-2 border border-[#223456] hover:border-[#8A2BE2]/70 bg-[#0B0E1B] text-slate-300 hover:text-[#C084FC] rounded-[2px] transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Mobile-First Viewport */}
      <main
        className={`relative z-10 flex-1 w-full max-w-lg mx-auto px-3.5 sm:px-4 ${
          showChrome ? 'pb-24' : 'pb-6'
        }`}
      >
        {state.activeScreen === 'auth' && <HunterAuthScreen />}
        {state.activeScreen === 'calibration' && <PlayerCalibrationScreen />}
        {state.activeScreen === 'quest' && <QuestEngineScreen />}
        {state.activeScreen === 'dungeon' && <ActiveDungeonScreen />}
        {state.activeScreen === 'status' && <HunterStatusScreen />}
      </main>

      {/* Bottom Mobile Navigation Bar */}
      {showChrome && (
        <nav
          aria-label="Primary HUD Navigation"
          className="fixed bottom-0 inset-x-0 z-30 bg-[#05070D]/92 backdrop-blur-md border-t border-[#00F0FF]/30 pb-safe"
        >
          <div className="max-w-lg mx-auto grid grid-cols-4 gap-1 px-2 pt-2">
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
                  className={`relative flex flex-col items-center justify-center py-2 rounded-[3px] transition-all ${
                    active
                      ? 'bg-[#0F1326] text-[#00F0FF] border border-[#00F0FF]/55 shadow-[0_0_14px_rgba(0,240,255,0.22)]'
                      : 'text-[#5B77A3] hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-4 h-4" />
                    {hasLiveDungeon && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF] animate-pulse" />
                    )}
                    {hasAlert && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#FF2E63] shadow-[0_0_8px_#FF2E63] animate-pulse" />
                    )}
                  </div>
                  <span className="font-display text-[10px] tracking-wider uppercase mt-1">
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/88 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <HudFrame showCrest variant="violet" className="p-6 pt-8 text-center">
                <div className="font-mono text-[10px] tracking-[0.26em] text-[#C084FC] uppercase">
                  [DUNGEON CONQUERED // ARISE]
                </div>
                <h2 className="font-display text-2xl font-black text-white shadow-title-glow mt-1.5">
                  QUEST COMPLETE
                </h2>
                <p className="text-xs font-mono text-slate-300 mt-1">
                  {lastRewardSummary.dungeonTitle} • {lastRewardSummary.completionRate}% Sync
                </p>

                <div className="my-4 p-3.5 bg-[#05070D]/85 border border-[#8A2BE2]/60 rounded-[3px] space-y-2">
                  <div className="font-mono text-lg font-extrabold text-[#00F0FF] system-title-glow">
                    +{lastRewardSummary.xpEarned} EXP GAINED
                  </div>
                  <div className="text-xs font-mono text-slate-300">
                    Sets Completed: {lastRewardSummary.setsCompleted} /{' '}
                    {lastRewardSummary.totalSets}
                  </div>
                  {(lastRewardSummary.leveledUp || lastRewardSummary.rankedUp) && (
                    <div className="pt-1.5 border-t border-[#8A2BE2]/30 font-display text-xs text-[#E9D5FF]">
                      LEVEL UP! LV.{lastRewardSummary.newLevel} •{' '}
                      {lastRewardSummary.newRank}-RANK
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1.5 mb-5">
                  {(
                    Object.entries(lastRewardSummary.statGains) as Array<[string, number]>
                  ).map(([stat, val]) => (
                    <div
                      key={stat}
                      className="bg-[#05070D]/80 border border-[#00F0FF]/30 rounded-[2px] py-1.5"
                    >
                      <div className="font-display text-[10px] text-[#00F0FF]">{stat}</div>
                      <div className="font-mono text-xs font-bold text-white">+{val}</div>
                    </div>
                  ))}
                </div>

                <SystemBracketButton variant="violet" onClick={clearRewardSummary}>
                  <Sparkles className="w-4 h-4 text-[#C084FC]" />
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
