import { useEffect, useState } from 'react';
import {
  Activity,
  Compass,
  Download,
  HeartPulse,
  Swords,
  User,
} from 'lucide-react';
import { HudAmbientBackdrop } from './components/HudPrimitives';
import { ActiveDungeonScreen } from './components/screens/ActiveDungeonScreen';
import { CalibrationRevealScreen } from './components/screens/CalibrationRevealScreen';
import { HunterAuthScreen } from './components/screens/HunterAuthScreen';
import { HunterProfileScreen } from './components/screens/HunterProfileScreen';
import { HunterStatusScreen } from './components/screens/HunterStatusScreen';
import { MonarchPaywallScreen } from './components/screens/MonarchPaywallScreen';
import { OnboardingStep1Screen } from './components/screens/OnboardingStep1Screen';
import { OnboardingStep2Screen } from './components/screens/OnboardingStep2Screen';
import { QuestClearedScreen } from './components/screens/QuestClearedScreen';
import { QuestEngineScreen } from './components/screens/QuestEngineScreen';
import { RecoveryLabScreen } from './components/screens/RecoveryLabScreen';
import { SplashScreen } from './components/screens/SplashScreen';
import { SystemProvider, useSystem } from './context/SystemContext';
import { ScreenId, TabScreenId } from './types/system';

const TAB_ITEMS: Array<{
  id: TabScreenId;
  label: string;
  icon: typeof Activity;
}> = [
  { id: 'status', label: 'Status', icon: Activity },
  { id: 'quests', label: 'Quests', icon: Compass },
  { id: 'dungeon', label: 'Dungeon', icon: Swords },
  { id: 'lab', label: 'Lab', icon: HeartPulse },
  { id: 'hunter', label: 'Hunter', icon: User },
];

const AUTHENTICATED_TABS: Set<ScreenId> = new Set<ScreenId>([
  'status',
  'quests',
  'dungeon',
  'lab',
  'hunter',
]);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function SystemShell() {
  const { state, setActiveScreen } = useSystem();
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

  const showTabShell = AUTHENTICATED_TABS.has(state.activeScreen);

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col items-center">
      <HudAmbientBackdrop />

      {/* Mobile-First Commercial Shell Container */}
      <div className="relative z-10 w-full max-w-[430px] min-h-screen flex flex-col">
        {showTabShell && (
          <header
            className="sticky top-0 z-30 backdrop-blur-xl border-b border-cyan-500/15 px-4 h-14 flex items-center justify-between"
            style={{ backgroundColor: 'rgba(5, 7, 13, 0.85)' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-lg border border-cyan-500/40 bg-[#00F0FF]/10 flex items-center justify-center font-display text-xs font-black text-[#00F0FF]"
              >
                {state.hunter.rank}
              </span>
              <span className="font-display text-xs font-black tracking-[0.18em] text-white">
                <span className="text-[#00F0FF]">RE</span>AWAKEN
              </span>
            </div>

            {installPrompt ? (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                className="min-h-[40px] px-3 rounded-xl border border-cyan-500/35 bg-[#00F0FF]/10 text-[#00F0FF] inline-flex items-center gap-1.5 font-mono text-[10px] font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>INSTALL</span>
              </button>
            ) : (
              <span className="font-mono text-[10px] text-slate-400">
                {state.calibration.environment === 'home' ? 'HOME AI' : 'GYM AI'} ·{' '}
                {state.subscription.isPro ? 'MONARCH' : 'E-RANK'}
              </span>
            )}
          </header>
        )}

        <main className={`flex-1 px-4 ${showTabShell ? 'pb-28 pt-2' : 'py-2'}`}>
          {state.activeScreen === 'splash' && <SplashScreen />}
          {state.activeScreen === 'auth' && <HunterAuthScreen />}
          {state.activeScreen === 'onboarding_1' && <OnboardingStep1Screen />}
          {state.activeScreen === 'onboarding_2' && <OnboardingStep2Screen />}
          {state.activeScreen === 'calibration_reveal' && <CalibrationRevealScreen />}
          {state.activeScreen === 'paywall' && <MonarchPaywallScreen />}
          {state.activeScreen === 'status' && <HunterStatusScreen />}
          {state.activeScreen === 'quests' && <QuestEngineScreen />}
          {state.activeScreen === 'dungeon' && <ActiveDungeonScreen />}
          {state.activeScreen === 'quest_cleared' && <QuestClearedScreen />}
          {state.activeScreen === 'lab' && <RecoveryLabScreen />}
          {state.activeScreen === 'hunter' && <HunterProfileScreen />}
        </main>
      </div>

      {/* Persistent 5-Tab Bottom Navigation Bar with Center Highlighted Dungeon */}
      {showTabShell && (
        <nav
          aria-label="Primary App Navigation"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-cyan-500/20 backdrop-blur-xl pb-safe"
          style={{ backgroundColor: 'rgba(5, 7, 13, 0.94)' }}
        >
          <div className="max-w-[430px] mx-auto grid grid-cols-5 items-end px-2 pt-2 gap-1">
            {TAB_ITEMS.map((item) => {
              const Icon = item.icon;
              const isCenter = item.id === 'dungeon';
              const active = state.activeScreen === item.id;
              const hasLiveDungeon = isCenter && Boolean(state.activeDungeon);

              if (isCenter) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreen(item.id)}
                    className="relative flex flex-col items-center justify-center -mt-3 pb-1"
                  >
                    <div
                      className={`w-13 h-13 min-w-[52px] min-h-[52px] rounded-2xl border flex items-center justify-center transition-all ${
                        active
                          ? 'border-[#00F0FF] bg-gradient-to-br from-[#00F0FF] to-[#8A2BE2] text-[#05070D] shadow-[0_0_24px_rgba(0,240,255,0.5)]'
                          : 'border-[#00F0FF]/55 bg-[#0B1120] text-[#00F0FF] shadow-[0_0_18px_rgba(0,240,255,0.22)]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {hasLiveDungeon && (
                        <span className="absolute -top-1 right-2 w-2.5 h-2.5 rounded-full bg-[#FF2E63] ring-2 ring-[#05070D] animate-pulse" />
                      )}
                    </div>
                    <span
                      className={`font-display text-[10px] font-bold tracking-wider mt-1 ${
                        active ? 'text-[#00F0FF]' : 'text-slate-300'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  className={`min-h-[50px] flex flex-col items-center justify-center rounded-xl transition-colors py-1.5 ${
                    active
                      ? 'text-[#00F0FF] bg-[#00F0FF]/10'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-display text-[10px] font-bold tracking-wider mt-1">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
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
