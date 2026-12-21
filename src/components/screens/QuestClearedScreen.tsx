import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Sparkles, Trophy } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { feedbackEngine } from '../../utils/feedback';
import { HudFrame, SystemBracketButton } from '../HudPrimitives';

export function QuestClearedScreen() {
  const { state, lastRewardSummary, clearRewardSummary } = useSystem();
  const [displayXp, setDisplayXp] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const summary = lastRewardSummary;

  useEffect(() => {
    if (!summary) return;
    let frame = 0;
    const steps = 22;
    const interval = window.setInterval(() => {
      frame += 1;
      const ratio = Math.min(1, frame / steps);
      setDisplayXp(Math.round(summary.xpEarned * ratio));
      if (frame >= steps) window.clearInterval(interval);
    }, 30);
    return () => window.clearInterval(interval);
  }, [summary]);

  if (!summary) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <SystemBracketButton onClick={clearRewardSummary}>
          RETURN TO STATUS
        </SystemBracketButton>
      </div>
    );
  }

  async function handleCopySummary() {
    if (!summary) return;
    const text = `REAWAKEN // QUEST CLEARED\nHunter: ${state.auth.codename} (${summary.newRank}-Rank · LV.${summary.newLevel})\nDungeon: ${summary.questTitle}\nSets: ${summary.setsCompleted}/${summary.totalSets} (${summary.completionRate}%)\nReward: +${summary.xpEarned} EXP · ${summary.newPrCount} Shadow PRs`;
    try {
      await navigator.clipboard.writeText(text);
      feedbackEngine.playSystemVerify();
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  }

  function handleDownloadStoryCard() {
    if (!summary) return;
    feedbackEngine.playSystemVerify();
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#05070D');
    grad.addColorStop(0.5, '#0B1120');
    grad.addColorStop(1, '#1A0B2E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(72, 120, 936, 1680);

    ctx.fillStyle = '#00F0FF';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[ DUNGEON CONQUERED // ARISE ]', 540, 280);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 92px sans-serif';
    ctx.fillText('QUEST CLEARED', 540, 410);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '38px monospace';
    ctx.fillText(`${state.auth.codename} · ${summary.newRank}-RANK LV.${summary.newLevel}`, 540, 520);

    ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';
    ctx.fillRect(160, 640, 760, 320);
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(160, 640, 760, 320);

    ctx.fillStyle = '#00F0FF';
    ctx.font = 'bold 104px monospace';
    ctx.fillText(`+${summary.xpEarned} XP`, 540, 800);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '34px monospace';
    ctx.fillText(`${summary.setsCompleted}/${summary.totalSets} SETS (${summary.completionRate}%)`, 540, 895);

    ctx.fillStyle = '#D8B4FE';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(summary.questTitle.toUpperCase(), 540, 1140);

    ctx.fillStyle = '#FDE68A';
    ctx.font = '34px monospace';
    ctx.fillText(`${summary.newPrCount} SHADOW PRs CAPTURED`, 540, 1230);

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '28px monospace';
    ctx.fillText('REAWAKEN · PERSONAL AI TRAINER', 540, 1680);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `reawaken-clear-${summary.newRank}-lv${summary.newLevel}.png`;
    a.click();
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen flex flex-col justify-center py-8"
    >
      <HudFrame showCrest ornate variant="violet" className="p-5 sm:p-6 pt-9 space-y-5 text-center">
        <div>
          <div className="font-mono text-[10px] tracking-[0.26em] text-[#00F0FF] uppercase">
            [ DUNGEON CONQUERED // ARISE ]
          </div>
          <h1 className="font-display text-3xl font-black text-white shadow-title-glow mt-1">
            QUEST CLEARED
          </h1>
          <p className="font-mono text-xs text-slate-300 mt-1">
            {summary.questTitle} · {summary.completionRate}% Sync
          </p>
        </div>

        {/* Shareable Story Card Preview */}
        <div className="p-5 rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-[#05070D] via-[#0B1120] to-[#1A0E2E] space-y-3 shadow-inner">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>{state.auth.codename}</span>
            <span className="text-[#00F0FF]">
              {summary.newRank}-RANK · LV.{summary.newLevel}
            </span>
          </div>

          <div className="font-mono text-4xl font-black text-[#00F0FF] system-title-glow">
            +{displayXp} EXP
          </div>

          <div className="flex items-center justify-center gap-4 font-mono text-xs text-slate-300">
            <span>
              {summary.setsCompleted}/{summary.totalSets} Sets
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-[#F5B041]">
              <Trophy className="w-3.5 h-3.5" />
              {summary.newPrCount} Shadow PR{summary.newPrCount === 1 ? '' : 's'}
            </span>
          </div>

          {(summary.leveledUp || summary.rankedUp) && (
            <div className="pt-2 border-t border-white/10 font-display text-xs font-extrabold text-[#D8B4FE]">
              RANK / LEVEL ASCENSION → LV.{summary.newLevel} ({summary.newRank}-RANK)
            </div>
          )}
        </div>

        {/* 4 Stat Gains */}
        <div className="grid grid-cols-4 gap-2">
          {(Object.entries(summary.statGains) as Array<[string, number]>).map(
            ([stat, val]) => (
              <div
                key={stat}
                className="p-2.5 rounded-xl border border-white/10 bg-black/45"
              >
                <div className="font-display text-[10px] text-[#00F0FF]">{stat}</div>
                <div className="font-mono text-sm font-bold text-white mt-0.5">
                  +{val}
                </div>
              </div>
            )
          )}
        </div>

        {/* Social Share Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadStoryCard}
            className="min-h-[48px] px-3 rounded-xl border border-cyan-500/30 bg-[#00F0FF]/10 text-[#00F0FF] inline-flex items-center justify-center gap-2 font-mono text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            <span>STORY CARD</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="min-h-[48px] px-3 rounded-xl border border-white/15 bg-black/40 text-slate-200 inline-flex items-center justify-center gap-2 font-mono text-xs font-bold"
          >
            {copiedNotice ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>SHARE TEXT</span>
              </>
            )}
          </button>
        </div>

        <SystemBracketButton size="lg" variant="violet" onClick={clearRewardSummary}>
          <Sparkles className="w-4 h-4" />
          <span>RETURN TO STATUS →</span>
        </SystemBracketButton>
      </HudFrame>
    </motion.div>
  );
}
