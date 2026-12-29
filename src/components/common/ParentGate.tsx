import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mic,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  UserPen,
  Volume2,
  X,
} from 'lucide-react';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { ALL_PASSPORT_IDS } from '../../data/celestialBodies';
import {
  getRankedEnglishVoices,
  useNarrator,
  type RankedVoiceOption,
} from '../../hooks/useNarrator';
import { useSoundFX } from '../../hooks/useSoundFX';

export function ParentGateButton() {
  const theme = useAppStore((s) => s.theme);
  const setParentGateOpen = useAppStore((s) => s.setParentGateOpen);
  const { playClick } = useSoundFX();
  const cfg = THEME_CONFIG[theme];

  return (
    <button
      type="button"
      onClick={() => {
        playClick();
        setParentGateOpen(true);
      }}
      aria-label="Open settings"
      title="Settings"
      className={`relative flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border backdrop-blur-md transition-transform active:scale-95 sm:min-h-[56px] sm:min-w-[56px] ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
    >
      <Settings className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
    </button>
  );
}

export function ParentGateModal() {
  const isOpen = useAppStore((s) => s.isParentGateOpen);
  const setOpen = useAppStore((s) => s.setParentGateOpen);
  const theme = useAppStore((s) => s.theme);
  const kidName = useAppStore((s) => s.kidName);
  const ageGroup = useAppStore((s) => s.ageGroup);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const totalStarsBurst = useAppStore((s) => s.totalStarsBurst);
  const totalRocksBonked = useAppStore((s) => s.totalRocksBonked);
  const preferredVoiceURI = useAppStore((s) => s.preferredVoiceURI);
  const setPreferredVoiceURI = useAppStore((s) => s.setPreferredVoiceURI);
  const setAvatarBuilderOpen = useAppStore((s) => s.setAvatarBuilderOpen);
  const editProfile = useAppStore((s) => s.editProfile);
  const resetAllProgress = useAppStore((s) => s.resetAllProgress);

  const { playClick } = useSoundFX();
  const { speak } = useNarrator();

  const [confirmReset, setConfirmReset] = useState(false);
  const [voices, setVoices] = useState<RankedVoiceOption[]>([]);
  const cfg = THEME_CONFIG[theme];

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      return;
    }
    const loadVoices = () => setVoices(getRankedEnglishVoices());
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      };
    }
  }, [isOpen]);

  const handleVoiceChange = (uri: string) => {
    setPreferredVoiceURI(uri || null);
    playClick();
  };

  const handleTestVoice = () => {
    const name = getDisplayKidName(kidName);
    speak(`Hi ${name}! Ready to blast off into space together?`, `test:${Date.now()}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90dvh] w-full max-w-md overflow-y-auto border p-6 text-white ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.cardRadius} ${cfg.ui.panelShadow}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold leading-tight">
                    Grown-Ups Corner
                  </h2>
                  <p className="text-xs text-white/70">
                    Offline • Zero ads • Saved on device
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setOpen(false);
                }}
                aria-label="Close parent settings"
                className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Summary Stats */}
            <div className="mb-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-black/25 p-3.5 text-sm">
              <div>
                <div className="text-xs uppercase tracking-wider text-white/55">
                  Explorer
                </div>
                <div className="mt-0.5 truncate text-base font-bold">
                  {getDisplayKidName(kidName)} ({ageGroup}y)
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-white/55">
                  Stickers
                </div>
                <div className="mt-0.5 text-base font-bold">
                  {visitedIds.length} / {ALL_PASSPORT_IDS.length}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-white/55">
                  Stars Popped
                </div>
                <div className="mt-0.5 text-base font-bold text-amber-300">
                  ⭐ {totalStarsBurst}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-white/55">
                  Rocks Bonked
                </div>
                <div className="mt-0.5 text-base font-bold text-sky-200">
                  🪨 {totalRocksBonked}
                </div>
              </div>
            </div>

            {/* Narrator Voice Picker */}
            {voices.length > 0 && (
              <div className="mb-4 rounded-2xl border border-white/15 bg-black/20 p-3.5">
                <label
                  htmlFor="narrator-voice-select"
                  className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white/75"
                >
                  <Mic className="h-4 w-4 text-amber-300" />
                  Narrator Voice
                </label>
                <div className="flex gap-2">
                  <select
                    id="narrator-voice-select"
                    value={preferredVoiceURI ?? ''}
                    onChange={(e) => handleVoiceChange(e.target.value)}
                    className="min-h-[46px] flex-1 rounded-xl border border-white/20 bg-slate-900/90 px-3 text-sm font-semibold text-white outline-none focus:border-amber-300"
                  >
                    <option value="">Auto (Best Natural Voice)</option>
                    {voices.slice(0, 24).map((v) => (
                      <option key={v.uri} value={v.uri}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleTestVoice}
                    aria-label="Test selected voice"
                    className={`flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl px-3 ${cfg.ui.secondaryBtn}`}
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setOpen(false);
                  setAvatarBuilderOpen(true);
                }}
                className={`flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-4 text-base font-bold ${cfg.ui.secondaryBtn}`}
              >
                <Sparkles className="h-5 w-5 text-amber-300" />
                Customize Space Avatar
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  editProfile();
                }}
                className={`flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-4 text-base font-bold ${cfg.ui.secondaryBtn}`}
              >
                <UserPen className="h-5 w-5" />
                Edit Name &amp; Age
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setConfirmReset(true);
                  }}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/20 px-4 text-base font-bold text-rose-200 transition hover:bg-rose-500/30 active:scale-95"
                >
                  <RotateCcw className="h-5 w-5" />
                  Reset Stickers &amp; Start Over
                </button>
              ) : (
                <div className="rounded-2xl border border-rose-400/60 bg-rose-950/70 p-3.5 text-center">
                  <p className="mb-3 text-sm font-semibold text-rose-100">
                    Clear all {visitedIds.length} stickers and profile?
                  </p>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[48px] flex-1 rounded-xl bg-white/10 font-bold text-white hover:bg-white/20"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        resetAllProgress();
                      }}
                      className="min-h-[48px] flex-1 rounded-xl bg-rose-500 font-bold text-white hover:bg-rose-400"
                    >
                      Yes, Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
