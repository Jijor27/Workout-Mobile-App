import { ChangeEvent, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Check,
  Copy,
  Download,
  FileText,
  HardDrive,
  KeyRound,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Upload,
  User,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RANK_LADDER, RANK_META } from '../../data/questEngine';
import { getSavedRapidApiKey, saveRapidApiKey } from '../../data/rapidApiClient';
import { THEME_LIST } from '../../data/themes';
import { useSystem } from '../../context/SystemContext';
import { HunterRank } from '../../types/system';
import { feedbackEngine } from '../../utils/feedback';
import { HudFrame } from '../HudPrimitives';

type SettingsSection = 'profile' | 'report' | 'backup';

export function SettingsScreen() {
  const {
    state,
    protocol,
    setTheme,
    updateProfile,
    toggleSound,
    toggleHaptics,
    exportBackupJson,
    importBackupJson,
    generateTextReport,
    setActiveScreen,
    lockToAuthScreen,
    resetSystemState,
  } = useSystem();

  const { auth, hunter, history } = state;
  const [section, setSection] = useState<SettingsSection>('profile');

  // Profile Draft
  const [codenameDraft, setCodenameDraft] = useState(auth.codename);
  const [emailDraft, setEmailDraft] = useState(auth.email);
  const [bioDraft, setBioDraft] = useState(
    auth.bio ?? 'Home hypertrophy specialist ascending from E-Rank to Shadow Monarch.'
  );
  const [rankDraft, setRankDraft] = useState<HunterRank>(hunter.rank);
  const [rapidKeyDraft, setRapidKeyDraft] = useState(() => getSavedRapidApiKey());
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Report & Backup states
  const [statusMsg, setStatusMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [pasteImportText, setPasteImportText] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const avgCompletion =
    history.length > 0
      ? Math.round(history.reduce((s, h) => s + h.completionRate, 0) / history.length)
      : 0;

  function showStatus(type: 'ok' | 'err', text: string) {
    setStatusMsg({ type, text });
    window.setTimeout(() => setStatusMsg(null), 4000);
  }

  function handleSaveProfile() {
    updateProfile({
      codename: codenameDraft,
      email: emailDraft,
      bio: bioDraft,
      rank: rankDraft,
    });
    saveRapidApiKey(rapidKeyDraft);
    setProfileSavedToast(true);
    window.setTimeout(() => setProfileSavedToast(false), 2600);
  }

  function triggerDownload(filename: string, content: string, mime: string) {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  }

  async function handleCopyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      feedbackEngine.playSystemVerify();
      showStatus('ok', `${label} copied to clipboard.`);
    } catch {
      showStatus('err', 'Clipboard permission unavailable — use file export.');
    }
  }

  function handleExportJsonFile() {
    const json = exportBackupJson();
    const datePart = new Date().toISOString().slice(0, 10);
    const ok = triggerDownload(
      `system-arise-backup-${datePart}.json`,
      json,
      'application/json'
    );
    if (ok) {
      showStatus('ok', `Exported system-arise-backup-${datePart}.json`);
    } else {
      void handleCopyText(json, 'Backup JSON');
    }
  }

  function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importBackupJson(text);
      if (res.ok) {
        showStatus('ok', 'Backup imported and restored locally.');
      } else {
        showStatus('err', res.error);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handlePasteImport() {
    if (!pasteImportText.trim()) return;
    const res = importBackupJson(pasteImportText);
    if (res.ok) {
      setPasteImportText('');
      setShowPasteBox(false);
      showStatus('ok', 'Backup JSON restored locally.');
    } else {
      showStatus('err', res.error);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="pt-4 pb-10 space-y-5"
    >
      {/* COLOR THEME BAR (Always accessible at top of Settings) */}
      <HudFrame className="p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4" style={{ color: 'var(--sys-accent)' }} />
            <h1 className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase">
              AURA COLOR THEME
            </h1>
          </div>
          <span className="font-mono text-[10px] text-slate-400">INSTANT SYNC</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {THEME_LIST.map((preset) => {
            const active = (hunter.theme ?? 'monarch') === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setTheme(preset.id)}
                style={
                  active
                    ? {
                        borderColor: preset.accent,
                        boxShadow: `0 0 18px ${preset.accent}33`,
                      }
                    : undefined
                }
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-white/[0.07]'
                    : 'border-white/10 bg-black/25 hover:border-white/25'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full shrink-0 border border-white/30 shadow-md"
                  style={{ background: preset.swatchGradient }}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xs font-bold text-white truncate">
                    {preset.name}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {preset.subtitle}
                  </div>
                </div>
                {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: preset.accent }} />}
              </button>
            );
          })}
        </div>
      </HudFrame>

      {/* SETTINGS SUB-NAV TABS */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-black/40 border border-white/10">
        {(
          [
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'report', label: 'Report', icon: BarChart3 },
            { id: 'backup', label: 'Export / Import', icon: HardDrive },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                feedbackEngine.playClick();
                setSection(tab.id);
              }}
              style={
                active
                  ? {
                      borderColor: 'var(--sys-accent)',
                      color: '#FFFFFF',
                      backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
                    }
                  : undefined
              }
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg border font-display text-[11px] font-bold tracking-wider uppercase transition-all ${
                active ? '' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div
          className={`px-4 py-3 rounded-xl border font-mono text-xs ${
            statusMsg.type === 'ok'
              ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-400/50 bg-rose-500/10 text-rose-200'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* SECTION 1: PROFILE SETTING */}
      {section === 'profile' && (
        <HudFrame className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.2em] uppercase"
                style={{ color: 'var(--sys-accent)' }}
              >
                HUNTER IDENTITY
              </div>
              <h2 className="font-display text-base font-bold text-white">
                PROFILE SETTINGS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen('calibration')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 text-xs font-mono text-slate-200 hover:border-white/30"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Biometrics
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                HUNTER CODENAME
              </label>
              <input
                type="text"
                value={codenameDraft}
                onChange={(e) => setCodenameDraft(e.target.value)}
                maxLength={18}
                className="w-full bg-black/45 border border-white/15 focus:border-[var(--sys-accent)] px-3.5 py-2.5 rounded-lg font-mono text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                EMAIL (LOCAL PROFILE)
              </label>
              <input
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                placeholder="hunter@system.local"
                className="w-full bg-black/45 border border-white/15 focus:border-[var(--sys-accent)] px-3.5 py-2.5 rounded-lg font-mono text-sm text-white placeholder:text-slate-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
                HUNTER DOSSIER / BIO
              </label>
              <textarea
                rows={2}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                maxLength={140}
                className="w-full bg-black/45 border border-white/15 focus:border-[var(--sys-accent)] px-3.5 py-2 rounded-lg font-hud text-sm text-white focus:outline-none resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-slate-400 mb-1.5">
                <span>HUNTER RANK TIER</span>
                <span style={{ color: 'var(--sys-accent)' }}>
                  {RANK_META[rankDraft].label}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {RANK_LADDER.map((r) => {
                  const active = rankDraft === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        feedbackEngine.playSelect();
                        setRankDraft(r);
                      }}
                      style={
                        active
                          ? {
                              borderColor: 'var(--sys-accent)',
                              backgroundColor: 'rgba(var(--sys-accent-rgb), 0.2)',
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`py-2 rounded-lg border font-display text-xs font-bold transition-all ${
                        active ? '' : 'border-white/10 bg-black/30 text-slate-400'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400 mb-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                RAPIDAPI EXERCISEDB KEY (OPTIONAL)
              </label>
              <input
                type="password"
                value={rapidKeyDraft}
                onChange={(e) => setRapidKeyDraft(e.target.value)}
                placeholder="Stored locally on this device only"
                className="w-full bg-black/45 border border-white/15 focus:border-[var(--sys-accent)] px-3.5 py-2.5 rounded-lg font-mono text-xs text-white placeholder:text-slate-600 focus:outline-none"
              />
            </div>

            {/* Audio & Haptics */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={toggleSound}
                className={`py-2.5 px-3 rounded-lg border font-mono text-xs flex items-center justify-center gap-2 transition-colors ${
                  hunter.soundEnabled
                    ? 'border-[var(--sys-accent)] bg-white/5 text-white'
                    : 'border-white/10 bg-black/30 text-slate-400'
                }`}
              >
                {hunter.soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                <span>SFX: {hunter.soundEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={toggleHaptics}
                className={`py-2.5 px-3 rounded-lg border font-mono text-xs flex items-center justify-center gap-2 transition-colors ${
                  hunter.hapticsEnabled
                    ? 'border-[var(--sys-accent)] bg-white/5 text-white'
                    : 'border-white/10 bg-black/30 text-slate-400'
                }`}
              >
                <Vibrate className="w-4 h-4" />
                <span>HAPTICS: {hunter.hapticsEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSaveProfile}
              style={{
                borderColor: 'var(--sys-accent)',
                background: 'rgba(var(--sys-accent-rgb), 0.2)',
              }}
              className="flex-1 py-3 rounded-xl border font-display text-xs font-bold tracking-widest uppercase text-white inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all"
            >
              {profileSavedToast ? (
                <>
                  <Check className="w-4 h-4" /> SAVED LOCALLY
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> SAVE PROFILE
                </>
              )}
            </button>
            <button
              type="button"
              onClick={lockToAuthScreen}
              className="px-4 py-3 rounded-xl border border-white/15 bg-black/35 font-mono text-xs text-slate-300 hover:border-white/30"
            >
              Lock
            </button>
          </div>
        </HudFrame>
      )}

      {/* SECTION 2: TRAINING REPORT */}
      {section === 'report' && (
        <HudFrame className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.2em] uppercase"
                style={{ color: 'var(--sys-accent)' }}
              >
                PERFORMANCE ANALYTICS
              </div>
              <h2 className="font-display text-base font-bold text-white">
                HUNTER TRAINING REPORT
              </h2>
            </div>
            <FileText className="w-5 h-5" style={{ color: 'var(--sys-accent)' }} />
          </div>

          {/* Key KPIs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
              <div className="font-mono text-[10px] text-slate-400">DUNGEONS CLEARED</div>
              <div className="font-mono text-2xl font-extrabold text-white mt-0.5">
                {hunter.dungeonsCleared}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
              <div className="font-mono text-[10px] text-slate-400">TOTAL SETS LOGGED</div>
              <div className="font-mono text-2xl font-extrabold text-white mt-0.5">
                {hunter.totalSetsCompleted}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
              <div className="font-mono text-[10px] text-slate-400">AVG SYNC RATE</div>
              <div
                className="font-mono text-2xl font-extrabold mt-0.5"
                style={{ color: 'var(--sys-accent)' }}
              >
                {avgCompletion}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
              <div className="font-mono text-[10px] text-slate-400">ACTIVE STREAK</div>
              <div className="font-mono text-2xl font-extrabold text-white mt-0.5">
                {hunter.streakDays}D
              </div>
            </div>
          </div>

          {/* Protocol & Radar Summary */}
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 space-y-2">
            <div className="font-mono text-[10px] text-slate-400 uppercase">
              CURRENT SCIENTIFIC PROTOCOL
            </div>
            <div className="font-mono text-xs font-bold text-white">
              {protocol.summaryLine}
            </div>
            <div className="grid grid-cols-4 gap-2 pt-1">
              {(
                [
                  ['STR', hunter.radarStats.STR],
                  ['HYP', hunter.radarStats.HYP],
                  ['CON', hunter.radarStats.CON],
                  ['REC', hunter.radarStats.REC],
                ] as const
              ).map(([label, val]) => (
                <div key={label} className="text-center py-1.5 rounded-lg bg-white/5">
                  <div className="font-mono text-[10px] text-slate-400">{label}</div>
                  <div className="font-mono text-sm font-bold text-white">{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Session History */}
          <div>
            <div className="font-mono text-[10px] text-slate-400 uppercase mb-2">
              SESSION LOG ({history.length})
            </div>
            {history.length === 0 ? (
              <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-center text-xs text-slate-400 font-mono">
                Complete an Active Dungeon workout to populate your report log.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-black/35 border border-white/10 text-xs font-mono"
                  >
                    <div className="min-w-0">
                      <div className="text-white font-bold truncate">
                        [{entry.rank}] {entry.title}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(entry.completedAt).toLocaleDateString()} · {entry.setsCompleted}/
                        {entry.totalSets} sets ({entry.completionRate}%)
                      </div>
                    </div>
                    <span
                      className="font-bold shrink-0"
                      style={{ color: 'var(--sys-accent)' }}
                    >
                      +{entry.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Export Report Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyText(generateTextReport(), 'Training report')}
              className="py-2.5 px-3 rounded-xl border border-white/15 bg-white/5 hover:border-white/30 font-mono text-xs text-white inline-flex items-center justify-center gap-2"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Report
            </button>
            <button
              type="button"
              onClick={() => {
                const datePart = new Date().toISOString().slice(0, 10);
                triggerDownload(
                  `hunter-report-${datePart}.txt`,
                  generateTextReport(),
                  'text/plain'
                );
                showStatus('ok', `Downloaded hunter-report-${datePart}.txt`);
              }}
              style={{
                borderColor: 'var(--sys-accent)',
                backgroundColor: 'rgba(var(--sys-accent-rgb), 0.16)',
              }}
              className="py-2.5 px-3 rounded-xl border font-mono text-xs text-white inline-flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              Download .TXT
            </button>
          </div>
        </HudFrame>
      )}

      {/* SECTION 3: LOCAL STORAGE + EXPORT / IMPORT */}
      {section === 'backup' && (
        <HudFrame className="p-5 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.2em] uppercase"
                style={{ color: 'var(--sys-accent)' }}
              >
                OFFLINE DEVICE STORAGE
              </div>
              <h2 className="font-display text-base font-bold text-white">
                EXPORT &amp; IMPORT DATA
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-mono text-[10px] text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              AUTO-SAVED
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed bg-black/35 border border-white/10 rounded-xl p-3.5">
            All calibration biometrics, workout splits, daily quests, XP, and dungeon logs are
            stored locally on your device. Export a JSON backup anytime to move data between
            phones or reinstall safely.
          </p>

          {/* EXPORT */}
          <div className="space-y-2">
            <div className="font-mono text-[11px] text-slate-400 uppercase">
              EXPORT BACKUP
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportJsonFile}
                style={{
                  borderColor: 'var(--sys-accent)',
                  backgroundColor: 'rgba(var(--sys-accent-rgb), 0.18)',
                }}
                className="py-3 px-3 rounded-xl border font-display text-xs font-bold tracking-wider uppercase text-white inline-flex items-center justify-center gap-2 hover:brightness-110"
              >
                <Download className="w-4 h-4" />
                Export .JSON
              </button>
              <button
                type="button"
                onClick={() => void handleCopyText(exportBackupJson(), 'Backup JSON')}
                className="py-3 px-3 rounded-xl border border-white/15 bg-white/5 hover:border-white/30 font-display text-xs font-bold tracking-wider uppercase text-slate-200 inline-flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy JSON
              </button>
            </div>
          </div>

          {/* IMPORT */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] text-slate-400 uppercase">
              IMPORT BACKUP
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  fileInputRef.current?.click();
                }}
                className="py-3 px-3 rounded-xl border border-white/20 bg-white/5 hover:border-[var(--sys-accent)] font-display text-xs font-bold tracking-wider uppercase text-white inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Import File
              </button>
              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  setShowPasteBox((v) => !v);
                }}
                className="py-3 px-3 rounded-xl border border-white/15 bg-black/35 hover:border-white/30 font-display text-xs font-bold tracking-wider uppercase text-slate-300"
              >
                {showPasteBox ? 'Hide Paste' : 'Paste JSON'}
              </button>
            </div>

            {showPasteBox && (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={4}
                  value={pasteImportText}
                  onChange={(e) => setPasteImportText(e.target.value)}
                  placeholder="Paste exported SYSTEM // ARISE JSON backup here..."
                  className="w-full bg-black/50 border border-white/15 focus:border-[var(--sys-accent)] p-3 rounded-xl font-mono text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handlePasteImport}
                  style={{
                    borderColor: 'var(--sys-accent)',
                    backgroundColor: 'rgba(var(--sys-accent-rgb), 0.2)',
                  }}
                  className="w-full py-2.5 rounded-xl border font-display text-xs font-bold tracking-wider uppercase text-white"
                >
                  Restore From Pasted JSON
                </button>
              </div>
            )}
          </div>

          {/* SAFE RESET */}
          <div className="pt-3 border-t border-white/10">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/15 font-mono text-xs text-rose-300 inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Local Device Data
              </button>
            ) : (
              <div className="p-3 rounded-xl border border-rose-500/50 bg-rose-950/35 space-y-2.5 text-center">
                <div className="font-mono text-xs text-rose-200">
                  Erase all local workouts, stats, and calibration?
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="py-2 rounded-lg border border-white/15 bg-black/40 font-mono text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetSystemState();
                      setConfirmReset(false);
                    }}
                    className="py-2 rounded-lg border border-rose-500 bg-rose-500/25 font-mono text-xs font-bold text-rose-100"
                  >
                    Confirm Erase
                  </button>
                </div>
              </div>
            )}
          </div>
        </HudFrame>
      )}
    </motion.div>
  );
}
