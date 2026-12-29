import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Star, X } from 'lucide-react';
import {
  ALL_PASSPORT_IDS,
  CELESTIAL_BODIES,
  DWARF_PLANET_IDS,
  GALAXY_IDS,
  MAIN_TOUR_IDS,
} from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { SpaceAvatar } from '../common/SpaceAvatar';
import { unlockAudio, useSoundFX } from '../../hooks/useSoundFX';

const MOON_IDS = ALL_PASSPORT_IDS.filter(
  (id) => CELESTIAL_BODIES[id]?.category === 'moon'
);

interface StickerSectionProps {
  title: string;
  ids: string[];
  visitedIds: string[];
  onVisit: (id: string) => void;
}

function StickerSection({
  title,
  ids,
  visitedIds,
  onVisit,
}: StickerSectionProps) {
  const theme = useAppStore((s) => s.theme);
  const unlockedCount = ids.filter((id) => visitedIds.includes(id)).length;

  return (
    <div className="mb-5 last:mb-0">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h3 className="text-base font-bold text-white/95 sm:text-lg">{title}</h3>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-amber-200">
          {unlockedCount} / {ids.length}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6">
        {ids.map((id) => {
          const body = CELESTIAL_BODIES[id];
          const unlocked = visitedIds.includes(id);

          return (
            <button
              key={id}
              type="button"
              onClick={() => onVisit(id)}
              aria-label={
                unlocked
                  ? `${body.name} sticker collected! Tap to visit`
                  : `Visit ${body.name} to collect sticker`
              }
              className={`relative flex min-h-[104px] flex-col items-center justify-center rounded-2xl border p-2 text-center transition-transform active:scale-95 ${
                unlocked
                  ? 'border-amber-200/50 bg-white/15 shadow-md hover:bg-white/20'
                  : 'border-dashed border-white/20 bg-black/20 hover:bg-black/30'
              }`}
            >
              {unlocked && (
                <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-900">
                  <Star className="h-3 w-3 fill-slate-900" />
                </span>
              )}
              <PlanetOrb2D
                body={body}
                theme={theme}
                size={56}
                locked={!unlocked}
              />
              <span
                className={`mt-1 text-xs font-extrabold sm:text-sm ${
                  unlocked ? 'text-white' : 'text-white/45'
                }`}
              >
                {unlocked ? body.name : '???'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PassportModal() {
  const isOpen = useAppStore((s) => s.isPassportOpen);
  const setOpen = useAppStore((s) => s.setPassportOpen);
  const theme = useAppStore((s) => s.theme);
  const kidName = useAppStore((s) => s.kidName);
  const avatar = useAppStore((s) => s.avatar);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const totalStarsBurst = useAppStore((s) => s.totalStarsBurst);
  const totalRocksBonked = useAppStore((s) => s.totalRocksBonked);
  const setAvatarBuilderOpen = useAppStore((s) => s.setAvatarBuilderOpen);
  const flyToBody = useAppStore((s) => s.flyToBody);

  const { playClick, playWhoosh } = useSoundFX();
  const cfg = THEME_CONFIG[theme];

  const total = ALL_PASSPORT_IDS.length;
  const pct = Math.round((visitedIds.length / total) * 100);

  const handleVisit = (id: string) => {
    unlockAudio();
    playWhoosh();
    flyToBody(id);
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
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden border text-white ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.cardRadius} ${cfg.ui.panelShadow}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setAvatarBuilderOpen(true);
                  }}
                  aria-label="Customize space avatar"
                  className="group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white/30 bg-white/10 shadow-lg transition hover:scale-105 active:scale-95"
                >
                  <SpaceAvatar avatar={avatar} headOnly size={46} />
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-300 text-slate-900 shadow">
                    <Sparkles className="h-3 w-3" />
                  </span>
                </button>
                <div>
                  <h2 className="text-xl font-bold leading-tight sm:text-2xl">
                    {getDisplayKidName(kidName)}&apos;s Space Passport
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <div className="h-2.5 w-24 overflow-hidden rounded-full bg-black/35 sm:w-40">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-300 to-pink-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-amber-200 sm:text-sm">
                      {visitedIds.length}/{total}
                    </span>
                    <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-extrabold text-amber-200">
                      ⭐ {totalStarsBurst}
                    </span>
                    <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-xs font-extrabold text-sky-200">
                      🪨 {totalRocksBonked}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setOpen(false);
                }}
                aria-label="Close passport"
                className="flex min-h-[56px] min-w-[56px] shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95"
              >
                <X className="h-6 w-6" strokeWidth={2.8} />
              </button>
            </div>

            {/* Scrollable Sticker Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              <StickerSection
                title="☀️ Sun & Big Planets"
                ids={MAIN_TOUR_IDS}
                visitedIds={visitedIds}
                onVisit={handleVisit}
              />
              <StickerSection
                title="🪐 Dwarf Planets"
                ids={DWARF_PLANET_IDS}
                visitedIds={visitedIds}
                onVisit={handleVisit}
              />
              <StickerSection
                title="🌌 Giant Galaxies"
                ids={GALAXY_IDS}
                visitedIds={visitedIds}
                onVisit={handleVisit}
              />
              <StickerSection
                title="🌙 Friendly Moons"
                ids={MOON_IDS}
                visitedIds={visitedIds}
                onVisit={handleVisit}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
