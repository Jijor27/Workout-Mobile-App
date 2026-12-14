import { motion } from 'framer-motion';
import {
  CheckSquare,
  Droplets,
  Flame,
  Moon,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { RANK_LADDER, RANK_META } from '../../data/questEngine';
import { useSystem } from '../../context/SystemContext';
import { RadarStats } from '../../types/system';
import { HudFrame, SystemBracketButton } from '../HudPrimitives';

function StatsRadarChart({ stats }: { stats: RadarStats }) {
  const cx = 110;
  const cy = 110;
  const maxR = 72;

  const toPoint = (angleDeg: number, value: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const r = (Math.max(10, Math.min(100, value)) / 100) * maxR;
    return {
      x: Number((cx + r * Math.cos(rad)).toFixed(1)),
      y: Number((cy + r * Math.sin(rad)).toFixed(1)),
    };
  };

  const ringLevels = [33, 66, 100];
  const pStr = toPoint(0, stats.STR);
  const pHyp = toPoint(90, stats.HYP);
  const pCon = toPoint(180, stats.CON);
  const pRec = toPoint(270, stats.REC);

  const polygonPoints = `${pStr.x},${pStr.y} ${pHyp.x},${pHyp.y} ${pCon.x},${pCon.y} ${pRec.x},${pRec.y}`;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 220 220"
        className="w-52 h-52 overflow-visible"
        role="img"
        aria-label={`Hunter stats radar: STR ${stats.STR}, HYP ${stats.HYP}, CON ${stats.CON}, REC ${stats.REC}`}
      >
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
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          );
        })}

        <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="rgba(255,255,255,0.1)" />
        <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="rgba(255,255,255,0.1)" />

        <motion.polygon
          initial={{ opacity: 0.4, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          points={polygonPoints}
          fill="rgba(var(--sys-accent-rgb), 0.24)"
          stroke="var(--sys-accent)"
          strokeWidth="2"
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            filter: 'drop-shadow(0 0 10px rgba(var(--sys-accent-rgb), 0.5))',
          }}
        />

        {[pStr, pHyp, pCon, pRec].map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="3.5"
            fill="#FFFFFF"
            stroke="var(--sys-accent)"
            strokeWidth="2"
          />
        ))}

        <text x={cx} y={14} textAnchor="middle" className="fill-white font-display text-[11px] font-bold">
          STR {stats.STR}
        </text>
        <text x={200} y={cy + 4} textAnchor="middle" className="fill-white font-display text-[11px] font-bold">
          HYP {stats.HYP}
        </text>
        <text x={cx} y={206} textAnchor="middle" className="fill-white font-display text-[11px] font-bold">
          CON {stats.CON}
        </text>
        <text x={20} y={cy + 4} textAnchor="middle" className="fill-white font-display text-[11px] font-bold">
          REC {stats.REC}
        </text>
      </svg>
    </div>
  );
}

export function HunterStatusScreen() {
  const {
    state,
    incrementDailyTask,
    claimDailyQuestReward,
    togglePenaltyZonePreview,
  } = useSystem();

  const { hunter, auth, dailyQuest } = state;
  const xpPct = Math.min(100, Math.round((hunter.xp / Math.max(1, hunter.xpToNext)) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="pt-5 pb-10 space-y-5"
    >
      {/* HERO HUNTER CARD (Inspired by Solo Leveling character dossier UI) */}
      <HudFrame showCrest className="p-5 pt-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-baseline gap-2.5">
              <span
                className="font-display text-3xl font-black italic leading-none system-title-glow"
                style={{ color: 'var(--sys-accent)' }}
              >
                {hunter.rank}
              </span>
              <span className="font-mono text-[11px] tracking-[0.2em] text-slate-400 uppercase">
                RANK
              </span>
            </div>
            <div className="text-xs font-hud text-slate-300">
              {hunter.title} · {RANK_META[hunter.rank].label}
            </div>
            <h1 className="font-display text-xl font-extrabold text-white tracking-wider truncate">
              {auth.codename}
            </h1>
            {auth.bio && (
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{auth.bio}</p>
            )}
          </div>

          {/* Right Vertical Diamond Telemetry Rail */}
          <div className="shrink-0 pl-3 border-l border-white/10 space-y-2 text-right font-mono text-[11px]">
            {[
              ['LEVEL', String(hunter.level).padStart(2, '0')],
              ['STREAK', `${hunter.streakDays}D`],
              ['GATES', String(hunter.dungeonsCleared)],
              ['SETS', String(hunter.totalSetsCompleted)],
            ].map(([label, val]) => (
              <div key={label} className="flex items-center justify-end gap-2">
                <span className="text-slate-400">{label}</span>
                <span className="text-white font-bold">{val}</span>
                <span
                  className="w-1.5 h-1.5 rotate-45"
                  style={{ backgroundColor: 'var(--sys-accent)' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* EXP Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span style={{ color: 'var(--sys-accent)' }}>EXP PROGRESSION</span>
            <span className="text-slate-300">
              {hunter.xp} / {hunter.xpToNext} ({xpPct}%)
            </span>
          </div>
          <div className="h-2 bg-black/50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ duration: 0.55 }}
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, var(--sys-accent), var(--sys-secondary))',
              }}
            />
          </div>
        </div>

        {/* Rank Ladder E -> S */}
        <div className="grid grid-cols-6 gap-1.5">
          {RANK_LADDER.map((r) => {
            const current = r === hunter.rank;
            return (
              <div
                key={r}
                style={
                  current
                    ? {
                        borderColor: 'var(--sys-accent)',
                        backgroundColor: 'rgba(var(--sys-accent-rgb), 0.18)',
                        color: '#FFFFFF',
                      }
                    : undefined
                }
                className={`py-1.5 text-center font-display text-[11px] font-bold rounded-lg border ${
                  current ? '' : 'border-white/10 bg-black/30 text-slate-500'
                }`}
              >
                {r}
              </div>
            );
          })}
        </div>
      </HudFrame>

      {/* RADAR CHART */}
      <HudFrame className="p-5">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div
              className="font-mono text-[10px] tracking-[0.2em] uppercase"
              style={{ color: 'var(--sys-accent)' }}
            >
              STATUS MATRIX
            </div>
            <h2 className="font-display text-sm font-bold text-white">
              STR · HYP · CON · REC
            </h2>
          </div>
          <Flame className="w-4 h-4" style={{ color: 'var(--sys-accent)' }} />
        </div>
        <StatsRadarChart stats={hunter.radarStats} />
      </HudFrame>

      {/* ACTIVE DAILY QUESTS CHECKLIST */}
      <HudFrame className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div
              className="font-mono text-[10px] tracking-[0.2em] uppercase"
              style={{ color: 'var(--sys-accent)' }}
            >
              DAILY QUESTS
            </div>
            <h2 className="font-display text-sm font-bold text-white">
              STRENGTHENING CHECKLIST
            </h2>
          </div>
          <span className="font-mono text-xs font-bold" style={{ color: 'var(--sys-accent)' }}>
            {dailyQuest.tasks.filter((t) => t.current >= t.target).length}/{dailyQuest.tasks.length}
          </span>
        </div>

        <div className="space-y-2.5">
          {dailyQuest.tasks.map((task) => {
            const done = task.current >= task.target;
            const pct = Math.min(100, Math.round((task.current / task.target) * 100));
            return (
              <div
                key={task.id}
                className="p-3 rounded-xl border border-white/10 bg-black/35 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={dailyQuest.rewardClaimed}
                    onClick={() => incrementDailyTask(task.id, done ? 0 : task.target)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    {done ? (
                      <CheckSquare
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--sys-accent)' }}
                      />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className="font-hud text-sm font-bold text-white truncate flex items-center gap-1.5">
                      {task.id === 'hydration' && (
                        <Droplets className="w-3.5 h-3.5" style={{ color: 'var(--sys-accent)' }} />
                      )}
                      {task.id === 'sleep' && (
                        <Moon className="w-3.5 h-3.5" style={{ color: 'var(--sys-secondary)' }} />
                      )}
                      {task.label}
                    </span>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-slate-300">
                      [{task.current}/{task.target}
                      {task.category === 'recovery' ? ` ${task.unit}` : ''}]
                    </span>
                    {!done && !dailyQuest.rewardClaimed && (
                      <button
                        type="button"
                        onClick={() => incrementDailyTask(task.id)}
                        style={{
                          borderColor: 'rgba(var(--sys-accent-rgb), 0.5)',
                          color: 'var(--sys-accent)',
                        }}
                        className="px-2 py-0.5 text-[10px] font-mono border bg-white/5 rounded-md"
                      >
                        +{task.step}
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      background: done
                        ? 'linear-gradient(90deg, var(--sys-accent), #10B981)'
                        : 'var(--sys-accent)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {dailyQuest.rewardClaimed ? (
          <div className="py-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-center font-display text-xs tracking-wider text-emerald-300">
            DAILY REWARD CLAIMED
          </div>
        ) : (
          <SystemBracketButton
            type="button"
            disabled={!dailyQuest.completed}
            onClick={claimDailyQuestReward}
          >
            <span>
              {dailyQuest.completed ? 'CLAIM DAILY REWARD' : 'COMPLETE ALL DAILY QUESTS'}
            </span>
          </SystemBracketButton>
        )}
      </HudFrame>

      {/* Subtle Failure Penalty Zone Warning Notice */}
      <HudFrame
        variant={dailyQuest.penaltyZoneActive ? 'crimson' : 'violet'}
        className="p-4 flex items-start gap-3"
      >
        <ShieldAlert
          className="w-5 h-5 shrink-0 mt-0.5"
          style={{
            color: dailyQuest.penaltyZoneActive ? '#FF2E63' : 'var(--sys-secondary)',
          }}
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="font-display text-xs font-bold tracking-wider text-white uppercase">
            {dailyQuest.penaltyZoneActive
              ? '[!] PENALTY ZONE ACTIVE'
              : 'PENALTY ZONE WARNING'}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {dailyQuest.penaltyZoneActive
              ? 'Finish all Daily Quests above immediately to exit the Penalty Zone.'
              : 'Incomplete Daily Quests trigger the Penalty Zone conditioning protocol at reset.'}
          </p>
          {!dailyQuest.rewardClaimed && (
            <button
              type="button"
              onClick={togglePenaltyZonePreview}
              className="text-[11px] font-mono underline text-slate-400 hover:text-white"
            >
              {dailyQuest.penaltyZoneActive ? 'Dismiss test' : 'Preview penalty alert'}
            </button>
          )}
        </div>
      </HudFrame>
    </motion.div>
  );
}
