import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  Check,
  Flame,
  Home,
  Info,
  Building2,
  Swords,
} from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { feedbackEngine } from '../../utils/feedback';
import {
  BottomSheet,
  HudFrame,
  SystemBracketButton,
} from '../HudPrimitives';

export function HunterStatusScreen() {
  const {
    state,
    protocol,
    startDungeonDay,
    incrementDailyTask,
    claimDailyQuestReward,
    setActiveScreen,
  } = useSystem();

  const [showPenaltySheet, setShowPenaltySheet] = useState(false);

  const xpRatio = Math.min(100, Math.round((state.hunter.xp / state.hunter.xpToNext) * 100));
  const days = state.questPlan?.days ?? [];
  const nextDayIndex = days.length > 0 ? state.hunter.dungeonsCleared % days.length : 0;
  const todaysDay = days[nextDayIndex];

  const completedTasks = state.dailyQuest.tasks.filter((t) => t.current >= t.target).length;
  const isHome = state.calibration.environment === 'home';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 py-2"
    >
      {/* Compact Top Rank / XP Bar */}
      <HudFrame className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-xl border border-cyan-500/35 bg-[#00F0FF]/10 flex items-center justify-center font-display text-lg font-black text-[#00F0FF] shrink-0"
              style={{ boxShadow: '0 0 16px rgba(0,240,255,0.2)' }}
            >
              {state.hunter.rank}
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-black text-white truncate">
                {state.auth.codename}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                LV.{state.hunter.level} · {state.hunter.title}
              </div>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-xl border border-white/10 bg-black/40 flex items-center gap-1.5 shrink-0">
            <Flame className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span className="font-mono text-xs font-bold text-white">
              {state.hunter.streakDays}D
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <motion.div
              animate={{ width: `${xpRatio}%` }}
              transition={{ duration: 0.45 }}
              className="h-full rounded-full bg-gradient-to-r from-[#00F0FF] to-[#8A2BE2]"
            />
          </div>
          <div className="flex justify-between font-mono text-[10px] text-slate-400">
            <span>EXP PROGRESS</span>
            <span>
              {state.hunter.xp} / {state.hunter.xpToNext}
            </span>
          </div>
        </div>
      </HudFrame>

      {/* Penalty Warning Banner (only shown if triggered) */}
      {state.dailyQuest.penaltyZoneActive && (
        <HudFrame variant="crimson" className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-[#FF2E63] shrink-0" />
            <div>
              <div className="font-display text-xs font-extrabold text-[#FF85A5] uppercase">
                PENALTY ZONE ACTIVE
              </div>
              <p className="font-mono text-[11px] text-slate-300">
                Clear all 4 daily tasks today to clear penalty.
              </p>
            </div>
          </div>
        </HudFrame>
      )}

      {/* 1 Large Hero Card: Today's Prioritized Home Workout */}
      <HudFrame className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[#00F0FF] uppercase">
            {isHome ? <Home className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}
            {isHome ? 'HOME PRIORITY GATE' : 'GYM ARENA GATE'}
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            {protocol.splitTitle}
          </span>
        </div>

        {state.activeDungeon ? (
          <>
            <div>
              <h2 className="font-display text-xl font-black text-white">
                {state.activeDungeon.questTitle}
              </h2>
              <p className="font-mono text-xs text-slate-400 mt-1">
                Active session in progress · Boss: {state.activeDungeon.bossName}
              </p>
            </div>
            <SystemBracketButton
              size="lg"
              variant="violet"
              onClick={() => setActiveScreen('dungeon')}
            >
              <Swords className="w-4 h-4" />
              <span>RESUME ACTIVE DUNGEON</span>
            </SystemBracketButton>
          </>
        ) : todaysDay ? (
          <>
            <div>
              <h2 className="font-display text-xl font-black text-white">
                DAY {String(todaysDay.dayNumber).padStart(2, '0')} · {todaysDay.title}
              </h2>
              <p className="font-mono text-xs text-slate-400 mt-1">
                {todaysDay.totalSets} Working Sets · ~{todaysDay.estimatedMinutes} min ·{' '}
                {todaysDay.focusLabel}
              </p>
            </div>
            <SystemBracketButton
              size="lg"
              variant="cyan"
              onClick={() => startDungeonDay(todaysDay.dayNumber)}
            >
              <Swords className="w-4 h-4" />
              <span>ENTER DUNGEON</span>
            </SystemBracketButton>
          </>
        ) : (
          <SystemBracketButton
            size="lg"
            variant="cyan"
            onClick={() => setActiveScreen('quests')}
          >
            <span>VIEW QUEST PLAN</span>
          </SystemBracketButton>
        )}
      </HudFrame>

      {/* Clean 4-Item Daily Quests Checklist */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-display text-sm font-extrabold text-white tracking-wider">
              DAILY QUESTS
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              {completedTasks} / {state.dailyQuest.tasks.length} Conditioning Goals
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              setShowPenaltySheet(true);
            }}
            aria-label="Daily quest rules"
            className="min-w-[48px] min-h-[48px] rounded-xl border border-white/10 bg-white/[0.03] flex items-center justify-center text-slate-400 hover:text-white"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {state.dailyQuest.tasks.map((task) => {
            const done = task.current >= task.target;
            return (
              <button
                key={task.id}
                type="button"
                disabled={state.dailyQuest.rewardClaimed}
                onClick={() => incrementDailyTask(task.id)}
                className={`w-full min-h-[56px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-all ${
                  done
                    ? 'border-[#00F0FF]/50 bg-[#00F0FF]/10 text-white'
                    : 'border-white/10 bg-black/40 text-slate-200 hover:border-cyan-500/35'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'border-[#00F0FF] bg-[#00F0FF] text-[#05070D]'
                        : 'border-slate-600 bg-black/50 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`font-display text-xs font-bold tracking-wider truncate ${
                        done ? 'line-through text-slate-300' : 'text-white'
                      }`}
                    >
                      {task.label}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      Tap to log +{task.step} {task.unit}
                    </div>
                  </div>
                </div>

                <div className="font-mono text-xs font-extrabold shrink-0 text-right">
                  <span className={done ? 'text-[#00F0FF]' : 'text-white'}>
                    {task.current}
                  </span>
                  <span className="text-slate-500">
                    {' '}
                    / {task.target} {task.unit}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {state.dailyQuest.completed && !state.dailyQuest.rewardClaimed && (
          <SystemBracketButton size="lg" variant="violet" onClick={claimDailyQuestReward}>
            <Award className="w-4 h-4" />
            <span>CLAIM DAILY REWARD (+XP)</span>
          </SystemBracketButton>
        )}

        {state.dailyQuest.rewardClaimed && (
          <div className="min-h-[48px] px-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 flex items-center justify-center font-mono text-xs font-bold text-emerald-300">
            DAILY CONDITIONING COMPLETE · STREAK SECURED
          </div>
        )}
      </HudFrame>

      <BottomSheet
        isOpen={showPenaltySheet}
        onClose={() => setShowPenaltySheet(false)}
        eyebrow="SYSTEM REGULATION"
        title="Daily Conditioning & Penalty"
      >
        <p className="font-mono text-xs text-slate-300 leading-relaxed">
          Completing all 4 Daily Quests (Push-ups, Squats, Sit-ups, and 3L Hydration)
          awards bonus Hunter EXP, raises your consistency streak, and increases CON/REC
          stats. Missing a full calendar day activates a Penalty Notice until cleared.
        </p>
      </BottomSheet>
    </motion.div>
  );
}
