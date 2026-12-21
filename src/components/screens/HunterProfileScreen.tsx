import { ChangeEvent, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Crown,
  Download,
  FileText,
  HardDrive,
  Lock,
  Palette,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Trophy,
  Upload,
  User,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RANK_LADDER } from '../../data/questEngine';
import { isThemeUnlocked, THEME_LIST } from '../../data/themes';
import { useSystem } from '../../context/SystemContext';
import { HunterRank, RadarStatKey } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { BottomSheet, HudFrame, SystemBracketButton } from '../HudPrimitives';

function StatRadarChart({ stats }: { stats: Record<RadarStatKey, number> }) {
  const cx = 110;
  const cy = 110;
  const maxR = 76;

  const axes: Array<{ key: RadarStatKey; angleDeg: number }> = [
    { key: 'STR', angleDeg: -90 },
    { key: 'HYP', angleDeg: 0 },
    { key: 'CON', angleDeg: 90 },
    { key: 'REC', angleDeg: 180 },
  ];

  function polar(r: number, deg: number) {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  const polygonPoints = axes
    .map((a) => {
      const p = polar((stats[a.key] / 100) * maxR, a.angleDeg);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 220 220" className="w-52 h-52 mx-auto">
      {[25, 50, 75, 100].map((ring) => {
        const pts = axes
          .map((a) => {
            const p = polar((ring / 100) * maxR, a.angleDeg);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="rgba(0, 240, 255, 0.16)"
            strokeWidth="1"
          />
        );
      })}

      {axes.map((a) => {
        const edge = polar(maxR, a.angleDeg);
        const label = polar(maxR + 18, a.angleDeg);
        return (
          <g key={a.key}>
            <line
              x1={cx}
              y1={cy}
              x2={edge.x}
              y2={edge.y}
              stroke="rgba(0, 240, 255, 0.22)"
              strokeWidth="1"
            />
            <text
              x={label.x}
              y={label.y + 4}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {a.key}
            </text>
          </g>
        );
      })}

      <polygon
        points={polygonPoints}
        fill="rgba(0, 240, 255, 0.22)"
        stroke="#00F0FF"
        strokeWidth="2"
      />
    </svg>
  );
}

export function HunterProfileScreen() {
  const {
    state,
    setTheme,
    openPaywall,
    openCalibrationFlow,
    toggleSound,
    toggleHaptics,
    updateProfile,
    exportBackupJson,
    importBackupJson,
    generateTextReport,
    resetSystemState,
  } = useSystem();

  const [sheetMode, setSheetMode] = useState<'none' | 'profile' | 'report' | 'backup'>('none');
  const [codenameInput, setCodenameInput] = useState(state.auth.codename);
  const [emailInput, setEmailInput] = useState(state.auth.email);
  const [bioInput, setBioInput] = useState(state.auth.bio ?? '');
  const [rankInput, setRankInput] = useState<HunterRank>(state.hunter.rank);

  const [reportText, setReportText] = useState('');
  const [pasteJson, setPasteJson] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const records = Object.values(state.personalRecords).sort(
    (a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime()
  );

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFileImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importBackupJson(String(reader.result ?? ''));
      setStatusMessage(
        res.ok
          ? { type: 'ok', text: 'Hunter save restored from JSON file.' }
          : { type: 'err', text: res.error }
      );
    };
    reader.readAsText(file);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 py-2"
    >
      {/* Identity & Monarch Pass Card */}
      <HudFrame className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl border border-cyan-500/35 bg-[#00F0FF]/12 flex items-center justify-center font-display text-xl font-black text-[#00F0FF] shrink-0">
              {state.hunter.rank}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-black text-white truncate">
                  {state.auth.codename}
                </h1>
                {state.subscription.isPro && (
                  <Crown className="w-4 h-4 text-[#F5B041] shrink-0" />
                )}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                LV.{state.hunter.level} · {state.hunter.dungeonsCleared} Dungeons Cleared
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              setCodenameInput(state.auth.codename);
              setEmailInput(state.auth.email);
              setBioInput(state.auth.bio ?? '');
              setRankInput(state.hunter.rank);
              setSheetMode('profile');
            }}
            className="min-h-[48px] px-3.5 rounded-xl border border-white/15 bg-black/40 font-mono text-xs text-slate-200 inline-flex items-center gap-1.5"
          >
            <User className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>EDIT</span>
          </button>
        </div>

        {!state.subscription.isPro && (
          <SystemBracketButton variant="violet" onClick={openPaywall}>
            <Crown className="w-4 h-4" />
            <span>UNLOCK SHADOW MONARCH PASS</span>
          </SystemBracketButton>
        )}
      </HudFrame>

      {/* 4-Axis Stat Radar */}
      <HudFrame className="p-4 sm:p-5 space-y-3">
        <div className="font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase text-center">
          4-AXIS COMBAT RADAR
        </div>

        <StatRadarChart stats={state.hunter.radarStats} />

        <div className="grid grid-cols-4 gap-2">
          {(['STR', 'HYP', 'CON', 'REC'] as RadarStatKey[]).map((key) => (
            <div
              key={key}
              className="p-2.5 rounded-xl border border-white/10 bg-black/40 text-center"
            >
              <div className="font-mono text-[10px] text-[#00F0FF]">{key}</div>
              <div className="font-mono text-sm font-extrabold text-white">
                {state.hunter.radarStats[key]}
              </div>
            </div>
          ))}
        </div>
      </HudFrame>

      {/* Shadow Army PR Vault */}
      <HudFrame className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <Trophy className="w-4 h-4 text-[#F5B041]" />
            <span>SHADOW ARMY PR VAULT</span>
          </div>
          <span className="font-mono text-[11px] text-[#00F0FF]">
            {records.length} RECORDS
          </span>
        </div>

        {records.length === 0 ? (
          <div className="p-4 rounded-xl border border-white/10 bg-black/35 text-center font-mono text-xs text-slate-400">
            Complete sets inside Focus Mode Dungeon to extract your first Shadow PR.
          </div>
        ) : (
          <div className="space-y-2">
            {records.slice(0, 5).map((pr) => (
              <div
                key={pr.exerciseId}
                className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-white/10 bg-black/40 flex items-center justify-between gap-2"
              >
                <span className="font-display text-xs font-bold text-white truncate">
                  {pr.exerciseName}
                </span>
                <span className="font-mono text-xs font-bold text-[#00F0FF] shrink-0">
                  {pr.bestReps}R @ {pr.bestLoadKg > 0 ? `${pr.bestLoadKg}KG` : 'BW'}
                </span>
              </div>
            ))}
          </div>
        )}
      </HudFrame>

      {/* Rank-Locked AURA Theme Switcher */}
      <HudFrame className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
            <Palette className="w-4 h-4 text-[#00F0FF]" />
            <span>AURA THEME ENGINE</span>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            {state.subscription.isPro ? 'ALL UNLOCKED' : `${state.hunter.rank}-RANK`}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {THEME_LIST.map((t) => {
            const unlocked = isThemeUnlocked(
              t.id,
              state.hunter.rank,
              state.subscription.isPro
            );
            const selected = (state.hunter.theme ?? 'cyan') === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (!unlocked) {
                    openPaywall();
                    return;
                  }
                  setTheme(t.id);
                }}
                className={`min-h-[60px] p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                  selected
                    ? 'border-[#00F0FF] bg-[#00F0FF]/12 text-white'
                    : unlocked
                    ? 'border-white/10 bg-black/40 text-slate-200 hover:border-white/25'
                    : 'border-white/5 bg-black/60 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-5 h-5 rounded-full shrink-0 border border-white/20"
                    style={{ background: t.swatchGradient }}
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold truncate">
                      {t.name}
                    </div>
                    <div className="font-mono text-[9px] text-slate-400 truncate">
                      {unlocked ? (selected ? 'ACTIVE' : 'UNLOCKED') : `PRO · ${t.requiredRank}-RANK`}
                    </div>
                  </div>
                </div>
                {!unlocked && <Lock className="w-3.5 h-3.5 text-[#F5B041] shrink-0" />}
              </button>
            );
          })}
        </div>
      </HudFrame>

      {/* Audio, Haptics & Settings Actions */}
      <HudFrame className="p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={toggleSound}
            className="min-h-[48px] px-3 rounded-xl border border-white/10 bg-black/40 inline-flex items-center justify-center gap-2 font-mono text-xs text-slate-200"
          >
            {state.hunter.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#00F0FF]" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <span>SFX: {state.hunter.soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={toggleHaptics}
            className="min-h-[48px] px-3 rounded-xl border border-white/10 bg-black/40 inline-flex items-center justify-center gap-2 font-mono text-xs text-slate-200"
          >
            <Vibrate
              className={`w-4 h-4 ${
                state.hunter.hapticsEnabled ? 'text-[#00F0FF]' : 'text-slate-500'
              }`}
            />
            <span>HAPTIC: {state.hunter.hapticsEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={openCalibrationFlow}
          className="w-full min-h-[48px] px-4 rounded-xl border border-white/10 bg-black/40 flex items-center justify-between font-mono text-xs text-slate-200 hover:border-cyan-500/35"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#00F0FF]" />
            <span>Re-Run Calibration Wizard</span>
          </span>
          <span className="text-slate-500">→</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              setReportText(generateTextReport());
              setSheetMode('report');
            }}
            className="min-h-[48px] px-3 rounded-xl border border-white/10 bg-black/40 inline-flex items-center justify-center gap-2 font-mono text-xs text-slate-200"
          >
            <FileText className="w-4 h-4 text-[#00F0FF]" />
            <span>REPORT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              feedbackEngine.playClick();
              setStatusMessage(null);
              setSheetMode('backup');
            }}
            className="min-h-[48px] px-3 rounded-xl border border-white/10 bg-black/40 inline-flex items-center justify-center gap-2 font-mono text-xs text-slate-200"
          >
            <HardDrive className="w-4 h-4 text-[#00F0FF]" />
            <span>BACKUP JSON</span>
          </button>
        </div>
      </HudFrame>

      {/* BottomSheet: Profile Editor */}
      <BottomSheet
        isOpen={sheetMode === 'profile'}
        onClose={() => setSheetMode('none')}
        eyebrow="HUNTER REGISTRY"
        title="Profile Settings"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="font-mono text-[10px] text-slate-400 uppercase">
              Codename
            </label>
            <input
              type="text"
              value={codenameInput}
              onChange={(e) => setCodenameInput(e.target.value)}
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-black/50 border border-white/15 font-mono text-sm text-white focus:border-[#00F0FF] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-[10px] text-slate-400 uppercase">
              Email
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="hunter@reawaken.app"
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-black/50 border border-white/15 font-mono text-sm text-white focus:border-[#00F0FF] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-[10px] text-slate-400 uppercase">
              Rank Calibration
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {RANK_LADDER.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRankInput(r)}
                  className={`min-h-[48px] rounded-xl border font-display text-sm font-bold ${
                    rankInput === r
                      ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white'
                      : 'border-white/10 bg-black/40 text-slate-400'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <SystemBracketButton
            onClick={() => {
              updateProfile({
                codename: codenameInput,
                email: emailInput,
                bio: bioInput,
                rank: rankInput,
              });
              setSheetMode('none');
            }}
          >
            <span>SAVE PROFILE</span>
          </SystemBracketButton>
        </div>
      </BottomSheet>

      {/* BottomSheet: Text Report */}
      <BottomSheet
        isOpen={sheetMode === 'report'}
        onClose={() => setSheetMode('none')}
        eyebrow="HUNTER TELEMETRY"
        title="Training Report"
      >
        <pre className="p-3.5 rounded-xl border border-white/10 bg-black/60 font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
          {reportText}
        </pre>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(reportText);
              setCopiedReport(true);
              window.setTimeout(() => setCopiedReport(false), 1800);
            }}
            className="min-h-[48px] rounded-xl border border-white/15 bg-black/40 inline-flex items-center justify-center gap-2 font-mono text-xs text-slate-200"
          >
            {copiedReport ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedReport ? 'COPIED' : 'COPY REPORT'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadFile(
                `reawaken-report-${state.auth.codename.toLowerCase()}.txt`,
                reportText,
                'text/plain'
              )
            }
            className="min-h-[48px] rounded-xl border border-cyan-500/35 bg-[#00F0FF]/10 inline-flex items-center justify-center gap-2 font-mono text-xs text-[#00F0FF] font-bold"
          >
            <Download className="w-4 h-4" />
            <span>SAVE .TXT</span>
          </button>
        </div>
      </BottomSheet>

      {/* BottomSheet: JSON Backup Export / Import / Reset */}
      <BottomSheet
        isOpen={sheetMode === 'backup'}
        onClose={() => setSheetMode('none')}
        eyebrow="LOCAL STORAGE"
        title="Export & Import Save"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `reawaken-backup-${state.auth.codename.toLowerCase()}.json`,
                  exportBackupJson(),
                  'application/json'
                )
              }
              className="min-h-[48px] px-3 rounded-xl border border-cyan-500/35 bg-[#00F0FF]/10 inline-flex items-center justify-center gap-2 font-mono text-xs font-bold text-[#00F0FF]"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT .JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-3 rounded-xl border border-white/15 bg-black/40 inline-flex items-center justify-center gap-2 font-mono text-xs font-bold text-slate-200"
            >
              <Upload className="w-4 h-4" />
              <span>IMPORT FILE</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>

          <textarea
            rows={3}
            value={pasteJson}
            onChange={(e) => setPasteJson(e.target.value)}
            placeholder="Or paste exported REAWAKEN JSON here..."
            className="w-full p-3 rounded-xl bg-black/50 border border-white/15 font-mono text-xs text-slate-200 focus:border-[#00F0FF] focus:outline-none"
          />

          <button
            type="button"
            onClick={() => {
              const res = importBackupJson(pasteJson);
              setStatusMessage(
                res.ok
                  ? { type: 'ok', text: 'Backup imported successfully.' }
                  : { type: 'err', text: res.error }
              );
            }}
            className="w-full min-h-[48px] rounded-xl border border-white/15 bg-white/5 font-mono text-xs text-white"
          >
            <RefreshCw className="w-3.5 h-3.5 inline mr-1.5" />
            RESTORE FROM PASTED JSON
          </button>

          {statusMessage && (
            <div
              className={`p-3 rounded-xl border font-mono text-xs ${
                statusMessage.type === 'ok'
                  ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-[#FF2E63]/40 bg-[#FF2E63]/10 text-[#FF85A5]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              resetSystemState();
              setSheetMode('none');
            }}
            className="w-full min-h-[48px] rounded-xl border border-[#FF2E63]/40 bg-[#FF2E63]/10 font-mono text-xs font-bold text-[#FF85A5] inline-flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>WIPE LOCAL SAVE & RESET</span>
          </button>
        </div>
      </BottomSheet>
    </motion.div>
  );
}
