import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckSquare,
  Droplets,
  Flame,
  Moon,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Square,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RANK_LADDER, RANK_META } from '../../data/questEngine';
import { useSystem } from '../../context/SystemContext';
import { RadarStats } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import {
  HudFrame,
  SystemBracketButton,
  SystemExclamationBadge,
} from '../HudPrimitives';

function StatsRadarChart({ stats }: { stats: RadarStats }) {
  // 4-axis diamond radar: Top=STR, Right=HYP, Bottom=CON, Left=REC
  const cx = 110;
  const cy = 110;
  const maxR = 74;

  const toPoint = (angleDeg: number, value: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const r = (Math.max(8, Math.min(100, value)) / 100) * maxR;
    return {
      x: Number((cx + r * Math.cos(rad)).toFixed(1)),
      y: Number((cy + r * Math.sin(rad)).toFixed(1)),
    };
  };

  const ringLevels = [25, 50, 75, 100];
  const pStr = toPoint(0, stats.STR);
  const pHyp = toPoint(90, stats.HYP);
  const pCon = toPoint(180, stats.CON);
  const pRec = toPoint(270, stats.REC);

  const polygonPoints = `${pStr.x},${pStr.y} ${pHyp.x},${pHyp.y} ${pCon.x},${pCon.y} ${pRec.x},${pRec.y}`;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 220 220"
        className="w-56 h-56 overflow-visible"
        role="img"
        aria-label={`Hunter stats radar: STR ${stats.STR}, HYP ${stats.HYP}, CON ${stats.CON}, REC ${stats.REC}`}
      >
        <defs>
          <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#8A2BE2" stopOpacity="0.16" />
          </radialGradient>
        </defs>

        {/* Concentric grid rings */}
        {ringLevels.map((lvl) => {
          const top = toPoint(0, lvl);
          const right = toPoint(90, lvl);
          const bottom = toPoint(180, lvl);
          const left = toPoint(270, lvl);
          return (
            <polygon
              key={lvl}
              points={`${top.x},${top.y} ${right.x},${right.y} ${bottom.x},${bottom.y} ${left.x},${left.y}`}
              fill="none"
              stroke={lvl === 100 ? '#00F0FF' : '#8A2BE2'}
              strokeOpacity={lvl === 100 ? 0.35 : 0.25}
              strokeWidth={lvl === 100 ? 1.2 : 1}
              strokeDasharray={lvl === 50 ? '3 3' : undefined}
            />
          );
        })}

        {/* Crosshair axes */}
        <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="#223456" strokeWidth="1" />
        <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="#223456" strokeWidth="1" />

        {/* Data polygon */}
        <motion.polygon
          initial={{ opacity: 0.4, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          points={polygonPoints}
          fill="url(#radarFill)"
          stroke="#00F0FF"
          strokeWidth="2"
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            filter: 'drop-shadow(0 0 8px rgba(0,240,255,0.55))',
          }}
        />

        {/* Vertex dots */}
        {[pStr, pHyp, pCon, pRec].map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="3.8"
            fill="#FFFFFF"
            stroke="#00F0FF"
            strokeWidth="2"
          />
        ))}

        {/* Axis labels */}
        <text x={cx} y={14} textAnchor="middle" className="fill-[#00F0FF] font-display text-[11px] font-bold">
          STR
        </text>
        <text x={cx} y={26} textAnchor="middle" className="fill-white font-mono text-[10px]">
          {stats.STR}
        </text>

        <text x={204} y={cy - 3} textAnchor="middle" className="fill-[#00F0FF] font-display text-[11px] font-bold">
          HYP
        </text>
        <text x={204} y={cy + 10} textAnchor="middle" className="fill-white font-mono text-[10px]">
          {stats.HYP}
        </text>

        <text x={cx} y={202} textAnchor="middle" className="fill-[#00F0FF] font-display text-[11px] font-bold">
          CON
        </text>
        <text x={cx} y={214} textAnchor="middle" className="fill-white font-mono text-[10px]">
          {stats.CON}
        </text>

        <text x={16} y={cy - 3} textAnchor="middle" className="fill-[#00F0FF] font-display text-[11px] font-bold">
          REC
        </text>
        <text x={16} y={cy + 10} textAnchor="middle" className="fill-white font-mono text-[10px]">
          {stats.REC}
        </text>
      </svg>

      {/* Compact Legend */}
      <div className="grid grid-cols-4 gap-1.5 w-full mt-1">
        {(
          [
            ['STR', 'Strength', stats.STR],
            ['HYP', 'Hypertrophy', stats.HYP],
            ['CON', 'Consistency', stats.CON],
            ['REC', 'Recovery', stats.REC],
          ] as const
        ).map(([code, name, val]) => (
          <div
            key={code}
            className="bg-[#05070D]/80 border border-[#223456] rounded-[2px] py-1.5 px-1 text-center"
          >
            <div className="font-display text-[10px] text-[#00F0FF] font-bold">{code}</div>
            <div className="font-mono text-xs font-bold text-white">{val}</div>
            <div className="text-[9px] text-slate-400 truncate">{name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HunterStatusScreen() {
  const {
    state,
    incrementDailyTask,
    claimDailyQuestReward,
    togglePenaltyZonePreview,
    toggleSound,
    toggleHaptics,
    setActiveScreen,
    resetSystemState,
  } = useSystem();

  const { hunter, auth, dailyQuest, history } = state;
  const xpPct = Math.min(100, Math.round((hunter.xp / Math.max(1, hunter.xpToNext)) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="pt-4 pb-8 space-y-4"
    >
      {/* HUNTER LEVEL, RANK & EXP BAR */}
      <HudFrame showCrest variant="cyan" className="p-4 sm:p-5 pt-7">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-[3px] border border-[#00F0FF] bg-gradient-to-br from-[#121832] to-[#05070D] shadow-[0_0_18px_rgba(0,240,255,0.4)] flex flex-col items-center justify-center shrink-0">
              <span className="font-display text-2xl font-black text-[#00F0FF] system-title-glow leading-none">
                {hunter.rank}
              </span>
              <span className="font-mono text-[8px] tracking-widest text-slate-400 mt-0.5">
                RANK
              </span>
            </div>

            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#00F0FF] uppercase">
                [HUNTER STATUS WINDOW]
              </div>
              <h1 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-wider truncate">
                {auth.codename}
              </h1>
              <div className="text-xs font-hud text-[#C084FC] font-semibold">
                {hunter.title} • {RANK_META[hunter.rank].label}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="font-mono text-[10px] text-slate-400">LEVEL</div>
            <div className="font-mono text-2xl font-black text-white leading-none">
              {String(hunter.level).padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Animated EXP Bar */}
        <div className="bg-[#05070D]/85 border border-[#223456] rounded-[3px] p-3 mb-3">
          <div className="flex items-center justify-between font-mono text-xs mb-1.5">
            <span className="text-[#00F0FF] font-bold">EXP SYNCHRONIZATION</span>
            <span className="text-slate-300">
              {hunter.xp} / {hunter.xpToNext} ({xpPct}%)
            </span>
          </div>
          <div className="h-2.5 bg-[#0F1326] rounded-[2px] overflow-hidden border border-[#00F0FF]/25">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-[#1E6BFF] via-[#00F0FF] to-[#8A2BE2] shadow-[0_0_12px_rgba(0,240,255,0.75)]"
            />
          </div>
        </div>

        {/* Rank Ladder E -> S */}
        <div className="grid grid-cols-6 gap-1">
          {RANK_LADDER.map((r) => {
            const reached = RANK_LADDER.indexOf(r) <= RANK_LADDER.indexOf(hunter.rank);
            const current = r === hunter.rank;
            return (
              <div
                key={r}
                className={`py-1 text-center font-display text-[11px] font-bold rounded-[2px] border transition-all ${
                  current
                    ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.45)]'
                    : reached
                    ? 'border-[#8A2BE2]/60 bg-[#191033] text-[#D8B4FE]'
                    : 'border-[#223456] bg-[#05070D] text-[#455C80]'
                }`}
              >
                {r}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="bg-[#05070D]/75 border border-[#223456] rounded-[2px] p-2 text-center">
            <div className="font-mono text-[10px] text-slate-400">STREAK</div>
            <div className="font-mono text-sm font-bold text-[#00F0FF] inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {hunter.streakDays}D
            </div>
          </div>
          <div className="bg-[#05070D]/75 border border-[#223456] rounded-[2px] p-2 text-center">
            <div className="font-mono text-[10px] text-slate-400">GATES CLEARED</div>
            <div className="font-mono text-sm font-bold text-white">
              {hunter.dungeonsCleared}
            </div>
          </div>
          <div className="bg-[#05070D]/75 border border-[#223456] rounded-[2px] p-2 text-center">
            <div className="font-mono text-[10px] text-slate-400">SETS LOGGED</div>
            <div className="font-mono text-sm font-bold text-[#C084FC]">
              {hunter.totalSetsCompleted}
            </div>
          </div>
        </div>
      </HudFrame>

      {/* STATS RADAR CHART */}
      <HudFrame variant="cyan" className="p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-[#00F0FF]/20 pb-2.5 mb-3">
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
              [ATTRIBUTE MATRIX]
            </div>
            <h2 className="font-display text-sm sm:text-base font-bold text-white">
              HYPERTROPHY &amp; HUNTER RADAR
            </h2>
          </div>
          <Sparkles className="w-4 h-4 text-[#00F0FF]" />
        </div>

        <StatsRadarChart stats={hunter.radarStats} />
      </HudFrame>

      {/* FAILURE PENALTY ZONE WARNING NOTICE */}
      <HudFrame
        variant={dailyQuest.penaltyZoneActive ? 'crimson' : 'violet'}
        className="p-4"
      >
        <div className="flex items-start gap-3">
          <SystemExclamationBadge
            variant={dailyQuest.penaltyZoneActive ? 'crimson' : 'violet'}
            shape="circle"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-display text-xs font-extrabold tracking-[0.16em] uppercase ${
                  dailyQuest.penaltyZoneActive ? 'text-[#FF85A1]' : 'text-[#D8B4FE]'
                }`}
              >
                {dailyQuest.penaltyZoneActive
                  ? '[!] PENALTY ZONE ACTIVE — SURVIVAL PROTOCOL'
                  : '[!] FAILURE PENALTY ZONE NOTICE'}
              </span>
              <ShieldAlert
                className={`w-4 h-4 shrink-0 ${
                  dailyQuest.penaltyZoneActive ? 'text-[#FF2E63]' : 'text-[#8A2BE2]'
                }`}
              />
            </div>

            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              {dailyQuest.penaltyZoneActive
                ? 'Daily conditioning was incomplete. Clear all 5 Daily Quests below immediately to purge the Penalty Zone debuff and restore Streak.'
                : 'Failure to finish Push-ups, Squats, Sit-ups, Hydration, and Recovery Sleep before midnight triggers the Shadow Penalty Zone.'}
            </p>

            {!dailyQuest.rewardClaimed && (
              <button
                type="button"
                onClick={togglePenaltyZonePreview}
                className="mt-2.5 px-2.5 py-1 text-[10px] font-mono uppercase border border-[#8A2BE2]/60 text-[#D8B4FE] hover:bg-[#8A2BE2]/20 rounded-[2px] transition-colors"
              >
                {dailyQuest.penaltyZoneActive ? 'Dismiss Penalty Test' : 'Test Penalty Alert'}
              </button>
            )}
          </div>
        </div>
      </HudFrame>

      {/* ACTIVE DAILY QUESTS CHECKLIST */}
      <HudFrame variant="cyan" className="p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-[#00F0FF]/20 pb-2.5 mb-3.5">
          <div className="flex items-center gap-2.5">
            <SystemExclamationBadge variant="cyan" shape="square" />
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                [DAILY QUEST: STRENGTHENING]
              </div>
              <h2 className="font-display text-sm sm:text-base font-bold text-white">
                ACTIVE DAILY CHECKLIST
              </h2>
            </div>
          </div>

          <span className="font-mono text-xs text-[#00F0FF] font-bold">
            {dailyQuest.tasks.filter((t) => t.current >= t.target).length} /{' '}
            {dailyQuest.tasks.length}
          </span>
        </div>

        <div className="space-y-2.5 mb-4">
          {dailyQuest.tasks.map((task) => {
            const done = task.current >= task.target;
            const pct = Math.min(100, Math.round((task.current / task.target) * 100));
            return (
              <div
                key={task.id}
                className={`p-3 rounded-[3px] border transition-colors ${
                  done
                    ? 'border-[#00F0FF]/65 bg-[#0F2442]/60'
                    : 'border-[#223456] bg-[#05070D]/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <button
                    type="button"
                    disabled={dailyQuest.rewardClaimed}
                    onClick={() => incrementDailyTask(task.id, done ? 0 : task.target)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-[#00F0FF] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#5B77A3] shrink-0" />
                    )}
                    <span className="font-hud text-sm font-bold text-white truncate flex items-center gap-1.5">
                      {task.id === 'hydration' && <Droplets className="w-3.5 h-3.5 text-[#00F0FF]" />}
                      {task.id === 'sleep' && <Moon className="w-3.5 h-3.5 text-[#C084FC]" />}
                      {task.label}
                    </span>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#00F0FF]">
                      [{task.current}/{task.target}
                      {task.category === 'recovery' ? ` ${task.unit}` : ''}]
                    </span>
                    {!done && !dailyQuest.rewardClaimed && (
                      <button
                        type="button"
                        onClick={() => incrementDailyTask(task.id)}
                        className="px-2 py-0.5 text-[10px] font-mono border border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#00F0FF] hover:bg-[#00F0FF]/25 rounded-[2px]"
                      >
                        +{task.step}
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-1.5 bg-[#0F1326] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      done
                        ? 'bg-gradient-to-r from-[#00F0FF] to-[#10B981]'
                        : 'bg-gradient-to-r from-[#1E6BFF] to-[#00F0FF]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {dailyQuest.rewardClaimed ? (
          <div className="py-2.5 px-3 rounded-[3px] border border-[#10B981]/55 bg-[#10B981]/10 text-center font-display text-xs tracking-widest text-[#6EE7B7]">
            DAILY PROTOCOL COMPLETE — REWARD CLAIMED
          </div>
        ) : (
          <SystemBracketButton
            type="button"
            disabled={!dailyQuest.completed}
            onClick={claimDailyQuestReward}
          >
            <Award className="w-4 h-4" />
            <span>
              {dailyQuest.completed
                ? 'CLAIM DAILY REWARD (+XP & STATS)'
                : 'COMPLETE ALL DAILY TARGETS'}
            </span>
          </SystemBracketButton>
        )}
      </HudFrame>

      {/* AUDIO, HAPTICS & CALIBRATION CONTROLS */}
      <HudFrame variant="cyan" className="p-4">
        <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase mb-3">
          [SYSTEM PREFERENCES &amp; LOG]
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            type="button"
            onClick={toggleSound}
            className={`p-2.5 rounded-[3px] border font-mono text-xs flex items-center justify-center gap-2 transition-colors ${
              hunter.soundEnabled
                ? 'border-[#00F0FF]/60 bg-[#00F0FF]/10 text-[#00F0FF]'
                : 'border-[#223456] bg-[#05070D] text-slate-400'
            }`}
          >
            {hunter.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>SFX: {hunter.soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={toggleHaptics}
            className={`p-2.5 rounded-[3px] border font-mono text-xs flex items-center justify-center gap-2 transition-colors ${
              hunter.hapticsEnabled
                ? 'border-[#00F0FF]/60 bg-[#00F0FF]/10 text-[#00F0FF]'
                : 'border-[#223456] bg-[#05070D] text-slate-400'
            }`}
          >
            <Vibrate className="w-4 h-4" />
            <span>HAPTICS: {hunter.hapticsEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveScreen('calibration')}
            className="p-2.5 rounded-[3px] border border-[#223456] hover:border-[#00F0FF]/50 bg-[#05070D] font-mono text-xs text-slate-200 flex items-center justify-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>Recalibrate</span>
          </button>
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              resetSystemState();
            }}
            className="p-2.5 rounded-[3px] border border-[#223456] hover:border-[#FF2E63]/60 bg-[#05070D] font-mono text-xs text-slate-400 hover:text-[#FF85A1] flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Save</span>
          </button>
        </div>

        {history.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[#223456]">
            <div className="font-mono text-[10px] text-slate-400 uppercase mb-2">
              RECENT CLEARED DUNGEONS
            </div>
            <div className="space-y-1.5">
              {history.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-xs font-mono bg-[#05070D]/80 border border-[#223456] px-2.5 py-2 rounded-[2px]"
                >
                  <span className="text-slate-200 truncate pr-2">
                    [{item.rank}] {item.title}
                  </span>
                  <span className="text-[#00F0FF] shrink-0">+{item.xpEarned} XP</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {dailyQuest.penaltyZoneActive && (
          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-mono text-[#FF85A1]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Penalty active until daily conditioning is cleared.</span>
          </div>
        )}
      </HudFrame>
    </motion.div>
  );
}
