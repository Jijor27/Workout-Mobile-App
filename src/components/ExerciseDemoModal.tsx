import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ListChecks, PlayCircle, Target, X } from 'lucide-react';
import { ExerciseMediaMeta } from '../data/exerciseMedia';
import { feedbackEngine } from '../utils/feedback';
import { HudFrame, SystemExclamationBadge } from './HudPrimitives';

export function ExerciseDemoModal({
  exerciseName,
  media,
  onClose,
}: {
  exerciseName: string;
  media: ExerciseMediaMeta | null;
  onClose: () => void;
}) {
  const [videoFailed, setVideoFailed] = useState(false);

  if (!media) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#05070D]/90 backdrop-blur-md p-3 sm:p-4"
      >
        <motion.div
          initial={{ y: 24, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 16, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[88vh] overflow-y-auto"
        >
          <HudFrame showCrest variant="cyan" className="p-4 sm:p-5 pt-7">
            <div className="flex items-start justify-between gap-2 border-b border-[#00F0FF]/25 pb-3 mb-3.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <SystemExclamationBadge variant="cyan" shape="square" />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">
                    FORM DEMONSTRATION // EDB VIDEO
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                    {exerciseName}
                  </h3>
                  {media.sourceName && media.sourceName !== exerciseName && (
                    <div className="font-mono text-[10px] text-slate-400 truncate">
                      Ref: {media.sourceName}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  feedbackEngine.playClick();
                  onClose();
                }}
                aria-label="Close demonstration"
                className="p-1.5 border border-[#223456] hover:border-[#00F0FF]/60 text-slate-300 hover:text-[#00F0FF] rounded-[2px] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video / Image Player */}
            <div className="relative rounded-[3px] overflow-hidden border border-[#00F0FF]/45 bg-[#05070D] mb-4">
              {media.videoUrl && !videoFailed ? (
                <video
                  key={media.videoUrl}
                  src={media.videoUrl}
                  poster={media.imageUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  onError={() => setVideoFailed(true)}
                  className="w-full aspect-video object-contain bg-[#05070D]"
                />
              ) : (
                <img
                  src={media.imageUrl}
                  alt={exerciseName}
                  className="w-full aspect-video object-contain bg-[#05070D]"
                />
              )}

              <div className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#05070D]/85 border border-[#00F0FF]/45 font-mono text-[10px] text-[#00F0FF]">
                <PlayCircle className="w-3 h-3" />
                <span>{media.videoUrl && !videoFailed ? 'HD LOOP' : 'STILL PREVIEW'}</span>
              </div>
            </div>

            {/* Target Muscles */}
            {media.targetMuscles.length > 0 && (
              <div className="mb-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#00F0FF] uppercase mb-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>PRIMARY TARGET MUSCLES</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {media.targetMuscles.map((muscle) => (
                    <span
                      key={muscle}
                      className="px-2 py-0.5 text-[10px] font-mono border border-[#8A2BE2]/55 bg-[#191033] text-[#E9D5FF] rounded-[2px]"
                    >
                      {muscle}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Overview */}
            {media.overview && (
              <p className="text-xs text-slate-300 leading-relaxed mb-3.5 bg-[#05070D]/75 border border-[#223456] rounded-[3px] p-3">
                {media.overview}
              </p>
            )}

            {/* Instructions */}
            {media.instructions.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#00F0FF] uppercase mb-2">
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>EXECUTION PROTOCOL</span>
                </div>
                <ol className="space-y-2">
                  {media.instructions.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-200 bg-[#05070D]/80 border border-[#223456] rounded-[3px] p-2.5"
                    >
                      <span className="font-mono text-[11px] font-bold text-[#00F0FF] shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="leading-snug">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </HudFrame>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
