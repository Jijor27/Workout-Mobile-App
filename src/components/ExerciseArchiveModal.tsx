import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  KeyRound,
  Play,
  PlusCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ExerciseMediaMeta } from '../data/exerciseMedia';
import {
  fetchExerciseDbDetail,
  getSavedRapidApiKey,
  RapidSearchSummary,
  saveRapidApiKey,
  searchExerciseDb,
} from '../data/rapidApiClient';
import { feedbackEngine } from '../utils/feedback';
import { ExerciseDemoModal } from './ExerciseDemoModal';
import { HudFrame, SystemExclamationBadge } from './HudPrimitives';

export function ExerciseArchiveModal({
  isOpen,
  onClose,
  onAddExercise,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAddExercise?: (meta: ExerciseMediaMeta) => void;
}) {
  const [query, setQuery] = useState('');
  const [apiKey, setApiKey] = useState(() => getSavedRapidApiKey());
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'live' | 'offline'>('offline');
  const [results, setResults] = useState<RapidSearchSummary[]>([]);
  const [selectedDemo, setSelectedDemo] = useState<{
    name: string;
    media: ExerciseMediaMeta;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    void runSearch('');
  }, [isOpen]);

  async function runSearch(q: string) {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await searchExerciseDb(q, apiKey);
      setResults(res.results);
      setSourceMode(res.source);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach ExerciseDB API');
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    feedbackEngine.playClick();
    void runSearch(query);
  }

  async function handleOpenItem(item: RapidSearchSummary, forAdd = false) {
    feedbackEngine.playSelect();
    if (item.cachedMeta) {
      if (forAdd && onAddExercise) {
        onAddExercise(item.cachedMeta);
      } else {
        setSelectedDemo({ name: item.name, media: item.cachedMeta });
      }
      return;
    }

    setLoading(true);
    try {
      const detail = await fetchExerciseDbDetail(item.exerciseId, apiKey);
      if (detail) {
        if (forAdd && onAddExercise) {
          onAddExercise(detail);
        } else {
          setSelectedDemo({ name: detail.sourceName || item.name, media: detail });
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load exercise video');
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#05070D]/90 backdrop-blur-md p-3 sm:p-4"
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[88vh] flex flex-col"
        >
          <HudFrame showCrest variant="cyan" className="p-4 sm:p-5 pt-7 flex flex-col max-h-[86vh]">
            <div className="flex items-start justify-between gap-2 border-b border-[#00F0FF]/25 pb-3 mb-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <SystemExclamationBadge variant="cyan" shape="square" />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                    RAPIDAPI EXERCISEDB // {sourceMode === 'live' ? 'LIVE 200+ DB' : 'OFFLINE VAULT'}
                  </div>
                  <h2 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                    EXERCISE VIDEO ARCHIVE
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    feedbackEngine.playClick();
                    setShowKeyInput((v) => !v);
                  }}
                  title="Configure RapidAPI Key for live search"
                  className={`p-1.5 border rounded-[2px] transition-colors ${
                    apiKey
                      ? 'border-[#00F0FF]/60 bg-[#00F0FF]/15 text-[#00F0FF]'
                      : 'border-[#223456] text-slate-400 hover:text-white'
                  }`}
                >
                  <KeyRound className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close archive"
                  className="p-1.5 border border-[#223456] hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-[2px]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showKeyInput && (
              <div className="mb-3 p-2.5 bg-[#05070D] border border-[#8A2BE2]/55 rounded-[3px] space-y-2">
                <div className="font-mono text-[10px] text-[#D8B4FE] uppercase">
                  OPTIONAL RAPIDAPI KEY (STORED LOCALLY ON DEVICE)
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Paste X-RapidAPI-Key for full 200+ live search"
                    className="flex-1 bg-[#0B0E1B] border border-[#223456] focus:border-[#00F0FF] px-2.5 py-1.5 text-xs font-mono text-white rounded-[2px] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      saveRapidApiKey(apiKey);
                      setShowKeyInput(false);
                      void runSearch(query);
                    }}
                    className="px-3 py-1.5 font-mono text-[11px] border border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF] rounded-[2px]"
                  >
                    SAVE
                  </button>
                </div>
              </div>
            )}

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#00F0FF]/70 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search push-up, split squat, curl..."
                  className="w-full bg-[#05070D] border border-[#223456] focus:border-[#00F0FF] pl-8 pr-2.5 py-2 text-xs font-mono text-white rounded-[3px] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 border border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF] font-display text-[11px] font-bold rounded-[3px]"
              >
                SCAN
              </button>
            </form>

            {errorMsg && (
              <div className="mb-2 px-2.5 py-1.5 border border-[#FF2E63]/60 bg-[#FF2E63]/10 text-[11px] font-mono text-[#FF85A1] rounded-[2px]">
                [!] {errorMsg}
              </div>
            )}

            {/* Results List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {loading && (
                <div className="py-6 text-center font-mono text-xs text-[#00F0FF] animate-pulse">
                  [SCANNING EXERCISEDB ARCHIVE...]
                </div>
              )}

              {!loading && results.length === 0 && (
                <div className="py-6 text-center font-mono text-xs text-slate-400">
                  <Database className="w-5 h-5 mx-auto mb-1.5 text-[#5B77A3]" />
                  No exercises matched. Try another movement name or tap the Key icon for live search.
                </div>
              )}

              {!loading &&
                results.map((item) => (
                  <div
                    key={item.exerciseId}
                    className="flex items-center justify-between gap-2.5 p-2 bg-[#05070D]/85 border border-[#223456] hover:border-[#00F0FF]/50 rounded-[3px]"
                  >
                    <button
                      type="button"
                      onClick={() => void handleOpenItem(item, false)}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                    >
                      <div className="relative w-12 h-12 rounded-[2px] overflow-hidden border border-[#00F0FF]/35 bg-[#0B0E1B] shrink-0">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Sparkles className="w-4 h-4 text-[#00F0FF] m-auto mt-4" />
                        )}
                        <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-[#05070D]/85 flex items-center justify-center">
                          <Play className="w-2.5 h-2.5 text-[#00F0FF]" />
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="font-display text-xs font-bold text-white truncate">
                          {item.name}
                        </div>
                        <div className="font-mono text-[10px] text-[#00F0FF]">
                          Tap for HD Video &amp; Steps
                        </div>
                      </div>
                    </button>

                    {onAddExercise && (
                      <button
                        type="button"
                        onClick={() => void handleOpenItem(item, true)}
                        title="Add to Active Dungeon"
                        className="px-2 py-1.5 border border-[#8A2BE2]/65 bg-[#8A2BE2]/20 hover:bg-[#8A2BE2]/35 text-[#E9D5FF] font-mono text-[10px] rounded-[2px] inline-flex items-center gap-1 shrink-0"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        ADD
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </HudFrame>
        </motion.div>
      </div>

      {selectedDemo && (
        <ExerciseDemoModal
          exerciseName={selectedDemo.name}
          media={selectedDemo.media}
          onClose={() => setSelectedDemo(null)}
        />
      )}
    </>
  );
}
