import { motion } from 'framer-motion';
import { BookOpen, ChevronUp, Orbit, Rows3, Star } from 'lucide-react';
import {
  ALL_PASSPORT_IDS,
  CELESTIAL_BODIES,
  MAIN_TOUR_IDS,
  getBodyById,
} from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { AudioController } from '../common/AudioController';
import { ParentGateButton } from '../common/ParentGate';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { SpaceAvatar } from '../common/SpaceAvatar';
import { DwarfPlanetsDrawer } from './DwarfPlanetsDrawer';
import { PassportModal } from './PassportModal';
import { EllipticalSolarSystem } from './EllipticalSolarSystem';
import { unlockAudio, useSoundFX } from '../../hooks/useSoundFX';

const MAP_PLANET_SIZES: Record<string, number> = {
  sun: 122,
  mercury: 62,
  venus: 78,
  earth: 84,
  mars: 72,
  jupiter: 112,
  saturn: 118,
  uranus: 90,
  neptune: 84,
};

const MAP_WAVE_OFFSET_Y: Record<string, number> = {
  sun: 0,
  mercury: -26,
  venus: 22,
  earth: -28,
  mars: 26,
  jupiter: -22,
  saturn: 22,
  uranus: -28,
  neptune: 18,
};

export function GalaxyMap2D() {
  const theme = useAppStore((s) => s.theme);
  const kidName = useAppStore((s) => s.kidName);
  const avatar = useAppStore((s) => s.avatar);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const lastVisitedBodyId = useAppStore((s) => s.lastVisitedBodyId);
  const mapViewMode = useAppStore((s) => s.mapViewMode);
  const setMapViewMode = useAppStore((s) => s.setMapViewMode);
  const isDwarfDrawerOpen = useAppStore((s) => s.isDwarfDrawerOpen);
  const setDwarfDrawerOpen = useAppStore((s) => s.setDwarfDrawerOpen);
  const setPassportOpen = useAppStore((s) => s.setPassportOpen);
  const flyToBody = useAppStore((s) => s.flyToBody);

  const { playClick, playWhoosh } = useSoundFX();
  const cfg = THEME_CONFIG[theme];

  const lastBody = getBodyById(lastVisitedBodyId);
  const markerAnchorId =
    lastBody.category === 'moon' && lastBody.parentId
      ? lastBody.parentId
      : lastBody.id;

  const handleSelectPlanet = (id: string) => {
    unlockAudio();
    playWhoosh();
    flyToBody(id);
  };

  return (
    <div className="safe-area-pad relative z-10 flex h-full w-full flex-col justify-between">
      {/* Ultra-clean single-row Top HUD Bar even on 360px phones */}
      <header className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              playClick();
              setPassportOpen(true);
            }}
            aria-label="Open sticker passport"
            className={`landscape-btn flex min-h-[48px] items-center gap-2 rounded-full border pl-2 pr-3.5 text-sm font-bold backdrop-blur-md transition-transform active:scale-95 sm:min-h-[56px] sm:gap-2.5 sm:pl-2.5 sm:pr-5 sm:text-base ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
          >
            <SpaceAvatar avatar={avatar} headOnly size={30} />
            <BookOpen className={`hidden h-4 w-4 sm:block ${cfg.ui.accentText}`} strokeWidth={2.5} />
            <span className="hidden sm:inline">Passport</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2 py-0.5 text-xs font-extrabold text-amber-200 sm:px-2.5 sm:text-sm">
              <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              {visitedIds.length}/{ALL_PASSPORT_IDS.length}
            </span>
          </button>

          <div className="hidden rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white/90 backdrop-blur-sm lg:block">
            Hi, {getDisplayKidName(kidName)}! Tap a planet
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeSwitcher />
          <AudioController />
          <ParentGateButton />
        </div>
      </header>

      {/* Center Interactive Solar System Lane OR Elliptical Orbit View */}
      <main className="relative flex flex-1 items-center overflow-hidden">
        {mapViewMode === 'orbits' ? (
          <EllipticalSolarSystem
            markerAnchorId={markerAnchorId}
            onSelectPlanet={handleSelectPlanet}
          />
        ) : (
          <div className="relative flex h-full w-full items-center overflow-x-auto overflow-y-hidden no-scrollbar px-2 sm:px-4">
            <svg
              className="pointer-events-none absolute inset-x-0 top-1/2 h-40 w-full min-w-[820px] -translate-y-1/2"
              viewBox="0 0 1200 160"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 40 80 Q 170 28 290 80 T 550 80 T 830 80 T 1160 80"
                fill="none"
                stroke={cfg.ui.mapOrbitStroke}
                strokeWidth="3.5"
                strokeDasharray="10 12"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative mx-auto flex min-w-max items-center justify-around gap-3 py-8 sm:gap-5 lg:w-full lg:min-w-0 lg:gap-2 [@media(max-height:480px)]:pt-14 [@media(max-height:480px)]:pb-3">
              {MAIN_TOUR_IDS.map((id, idx) => {
                const body = CELESTIAL_BODIES[id];
                const isVisited = visitedIds.includes(id);
                const isHere = markerAnchorId === id;
                const size = MAP_PLANET_SIZES[id] ?? 78;
                const waveY = MAP_WAVE_OFFSET_Y[id] ?? 0;

                return (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, scale: 0.72, y: waveY + 24 }}
                    animate={{ opacity: 1, scale: 1, y: waveY }}
                    transition={{
                      type: 'spring',
                      stiffness: 240,
                      damping: 20,
                      delay: idx * 0.045,
                    }}
                    className="relative flex flex-col items-center"
                  >
                    {isHere && (
                      <motion.div
                        initial={{ y: -8 }}
                        animate={{ y: [-10, -2, -10] }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute -top-12 z-20 flex flex-col items-center gap-0.5 [@media(max-height:480px)]:-top-9"
                        aria-hidden="true"
                      >
                        <span
                          className={`flex items-center gap-1 whitespace-nowrap rounded-full border border-white/85 pl-0.5 pr-2.5 py-0.5 font-display text-xs font-extrabold leading-tight shadow-md ${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText}`}
                        >
                          <SpaceAvatar avatar={avatar} headOnly size={20} />
                          {getDisplayKidName(kidName)}
                        </span>
                      </motion.div>
                    )}

                    <motion.button
                      type="button"
                      onClick={() => handleSelectPlanet(id)}
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.9 }}
                      aria-label={`Fly to ${body.name}${isVisited ? ', visited' : ''}`}
                      className={`group relative flex min-h-[72px] min-w-[72px] flex-col items-center justify-center rounded-full p-1 focus:outline-none focus-visible:ring-4 ${cfg.ui.accentRing}`}
                    >
                      <div
                        className={
                          body.category === 'star'
                            ? 'animate-sun-glow'
                            : 'animate-gentle-float'
                        }
                        style={{
                          animationDelay: `${idx * 0.35}s`,
                          animationDuration: `${3.6 + (idx % 3) * 0.6}s`,
                        }}
                      >
                        <PlanetOrb2D body={body} theme={theme} size={size} />
                      </div>

                      {isVisited && (
                        <span
                          className="absolute right-0.5 top-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/90 bg-amber-400 text-slate-900 shadow-md"
                          aria-hidden="true"
                        >
                          <Star className="h-4 w-4 fill-slate-900 text-slate-900" />
                        </span>
                      )}

                      <span
                        className={`mt-1 rounded-full px-3 py-0.5 text-sm font-extrabold text-white shadow-md backdrop-blur-sm transition-colors sm:text-base ${
                          isHere
                            ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText}`
                            : 'bg-black/35 group-hover:bg-black/55'
                        }`}
                      >
                        {body.name}
                      </span>
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Bar: Orbit/Line Toggle + Dwarf Planets & Galaxies Drawer Toggle */}
      <footer className="flex w-full items-center justify-center gap-2.5 pb-0.5">
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playClick();
            setMapViewMode(mapViewMode === 'line' ? 'orbits' : 'line');
          }}
          aria-pressed={mapViewMode === 'orbits'}
          className={`landscape-btn flex min-h-[52px] items-center gap-2 rounded-full border px-4 text-sm font-extrabold backdrop-blur-md transition-transform active:scale-95 sm:min-h-[56px] sm:px-5 sm:text-base ${
            mapViewMode === 'orbits'
              ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} border-white/80`
              : `${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`
          }`}
        >
          {mapViewMode === 'orbits' ? (
            <>
              <Rows3 className="h-5 w-5" strokeWidth={2.5} />
              <span>Line</span>
            </>
          ) : (
            <>
              <Orbit className="h-5 w-5" strokeWidth={2.5} />
              <span>Orbits</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playClick();
            setDwarfDrawerOpen(!isDwarfDrawerOpen);
          }}
          aria-expanded={isDwarfDrawerOpen}
          className={`landscape-btn flex min-h-[52px] items-center gap-2 rounded-full border px-5 text-sm font-extrabold backdrop-blur-md transition-transform active:scale-95 sm:min-h-[56px] sm:px-6 sm:text-base ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
        >
          <span>🌌 Galaxies &amp; Dwarfs</span>
          <ChevronUp
            className={`h-5 w-5 transition-transform duration-300 ${
              isDwarfDrawerOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={2.8}
          />
        </button>
      </footer>

      <DwarfPlanetsDrawer />
      <PassportModal />
    </div>
  );
}
