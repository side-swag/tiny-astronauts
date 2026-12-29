import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Sparkles, X } from 'lucide-react';
import {
  CHEST_BADGES,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  SUIT_COLORS,
  VISOR_STYLES,
  type AvatarConfig,
} from '../../data/avatar';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { SpaceAvatar } from './SpaceAvatar';
import { useSoundFX } from '../../hooks/useSoundFX';

type CategoryId = 'face' | 'suit' | 'hair' | 'hairColor' | 'visor' | 'sticker';

const CATEGORIES: { id: CategoryId; label: string; emoji: string }[] = [
  { id: 'face', label: 'Face', emoji: '😊' },
  { id: 'suit', label: 'Suit', emoji: '🧑‍🚀' },
  { id: 'hair', label: 'Hair', emoji: '💇' },
  { id: 'hairColor', label: 'Hair Color', emoji: '🎨' },
  { id: 'visor', label: 'Visor', emoji: '🥽' },
  { id: 'sticker', label: 'Sticker', emoji: '⭐' },
];

export function AvatarBuilderModal() {
  const isOpen = useAppStore((s) => s.isAvatarBuilderOpen);
  const setOpen = useAppStore((s) => s.setAvatarBuilderOpen);
  const avatar = useAppStore((s) => s.avatar);
  const setAvatar = useAppStore((s) => s.setAvatar);
  const kidName = useAppStore((s) => s.kidName);
  const theme = useAppStore((s) => s.theme);
  const { playClick, playThemePop, playSuccess } = useSoundFX();

  const [activeCategory, setActiveCategory] = useState<CategoryId>('face');
  const cfg = THEME_CONFIG[theme];

  const update = (patch: Partial<AvatarConfig>) => {
    playThemePop();
    setAvatar({ ...avatar, ...patch });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            playClick();
            setOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ scale: 0.9, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden border text-white ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.cardRadius} ${cfg.ui.panelShadow}`}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/15 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className={`h-6 w-6 ${cfg.ui.accentText}`} />
                <h2 className="text-lg font-bold sm:text-2xl">
                  {getDisplayKidName(kidName)}&apos;s Space Suit
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setOpen(false);
                }}
                aria-label="Close avatar builder"
                className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95"
              >
                <X className="h-5 w-5" strokeWidth={2.8} />
              </button>
            </div>

            {/* Pinned Live Avatar Preview */}
            <div className="flex shrink-0 items-center justify-center border-b border-white/10 bg-black/15 py-4 sm:py-5">
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full border-2 border-white/20 bg-white/10 shadow-inner sm:h-48 sm:w-48">
                <motion.div
                  key={JSON.stringify(avatar)}
                  initial={{ scale: 0.92 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                >
                  <SpaceAvatar avatar={avatar} size={146} />
                </motion.div>
              </div>
            </div>

            {/* Horizontally Scrollable Category Tabs */}
            <div
              role="tablist"
              aria-label="Avatar customization categories"
              className="no-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto border-b border-white/10 px-4 py-3"
            >
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playClick();
                      setActiveCategory(cat.id);
                    }}
                    className={`flex min-h-[46px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-extrabold transition active:scale-95 ${
                      active
                        ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} ${cfg.ui.pillGlow}`
                        : 'bg-white/10 text-white/90 hover:bg-white/20'
                    }`}
                  >
                    <span aria-hidden="true">{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Category Options ONLY */}
            <div className="flex min-h-[118px] shrink-0 items-center justify-center px-5 py-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="flex flex-wrap items-center justify-center gap-3"
                >
                  {activeCategory === 'face' &&
                    SKIN_TONES.map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        aria-label={`Face color ${tone}`}
                        aria-pressed={avatar.skinTone === tone}
                        onClick={() => update({ skinTone: tone })}
                        className={`h-14 w-14 rounded-full border-2 transition-transform active:scale-90 ${
                          avatar.skinTone === tone
                            ? 'scale-110 border-white ring-4 ring-amber-300'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: tone }}
                      />
                    ))}

                  {activeCategory === 'suit' &&
                    SUIT_COLORS.map((col) => (
                      <button
                        key={col}
                        type="button"
                        aria-label={`Suit color ${col}`}
                        aria-pressed={avatar.suitColor === col}
                        onClick={() => update({ suitColor: col })}
                        className={`h-14 w-14 rounded-full border-2 transition-transform active:scale-90 ${
                          avatar.suitColor === col
                            ? 'scale-110 border-white ring-4 ring-amber-300'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: col }}
                      />
                    ))}

                  {activeCategory === 'hair' &&
                    HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        aria-pressed={avatar.hairStyle === hs.id}
                        onClick={() => update({ hairStyle: hs.id })}
                        className={`min-h-[52px] rounded-full px-5 text-base font-extrabold transition active:scale-95 ${
                          avatar.hairStyle === hs.id
                            ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} ring-2 ring-white`
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}

                  {activeCategory === 'hairColor' &&
                    HAIR_COLORS.map((hc) => (
                      <button
                        key={hc}
                        type="button"
                        aria-label={`Hair color ${hc}`}
                        aria-pressed={avatar.hairColor === hc}
                        onClick={() =>
                          update({
                            hairColor: hc,
                            // If hair was set to Cozy/none, switch to Swirl so they immediately see the color!
                            hairStyle:
                              avatar.hairStyle === 'none'
                                ? 'tuft'
                                : avatar.hairStyle,
                          })
                        }
                        className={`h-14 w-14 rounded-full border-2 transition-transform active:scale-90 ${
                          avatar.hairColor === hc
                            ? 'scale-110 border-white ring-4 ring-amber-300'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: hc }}
                      />
                    ))}

                  {activeCategory === 'visor' &&
                    VISOR_STYLES.map((vs) => (
                      <button
                        key={vs.id}
                        type="button"
                        aria-pressed={avatar.visorStyle === vs.id}
                        onClick={() => update({ visorStyle: vs.id })}
                        className={`min-h-[52px] rounded-full px-5 text-base font-extrabold transition active:scale-95 ${
                          avatar.visorStyle === vs.id
                            ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} ring-2 ring-white`
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {vs.label}
                      </button>
                    ))}

                  {activeCategory === 'sticker' &&
                    CHEST_BADGES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        aria-label={`Badge ${b.id}`}
                        aria-pressed={avatar.chestBadge === b.id}
                        onClick={() => update({ chestBadge: b.id })}
                        className={`flex h-16 w-16 items-center justify-center rounded-full text-3xl transition active:scale-90 ${
                          avatar.chestBadge === b.id
                            ? `${cfg.ui.chipActiveBg} scale-110 ring-4 ring-white`
                            : 'bg-white/10 hover:bg-white/20'
                        }`}
                      >
                        {b.emoji}
                      </button>
                    ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Pinned Footer Save CTA */}
            <div className="shrink-0 border-t border-white/15 px-5 py-3">
              <button
                type="button"
                onClick={() => {
                  playSuccess();
                  setOpen(false);
                }}
                className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-lg font-extrabold ${cfg.ui.primaryBtn}`}
              >
                <Check className="h-6 w-6" strokeWidth={3} />
                <span>Awesome! Save Suit</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
