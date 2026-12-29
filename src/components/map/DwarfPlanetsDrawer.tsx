import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Star } from 'lucide-react';
import {
  CELESTIAL_BODIES,
  DWARF_PLANET_IDS,
  GALAXY_IDS,
} from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import { useAppStore } from '../../store/useAppStore';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { unlockAudio, useSoundFX } from '../../hooks/useSoundFX';

export function DwarfPlanetsDrawer() {
  const isOpen = useAppStore((s) => s.isDwarfDrawerOpen);
  const setOpen = useAppStore((s) => s.setDwarfDrawerOpen);
  const theme = useAppStore((s) => s.theme);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const flyToBody = useAppStore((s) => s.flyToBody);

  const { playClick, playWhoosh } = useSoundFX();
  const cfg = THEME_CONFIG[theme];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              playClick();
              setOpen(false);
            }}
            className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.section
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            aria-label="Dwarf planets and galaxies drawer"
            className={`fixed inset-x-0 bottom-0 z-40 mx-auto max-h-[82dvh] max-w-4xl overflow-y-auto rounded-t-[2.25rem] border-x border-t p-4 pb-6 text-white shadow-2xl backdrop-blur-xl sm:p-5 sm:pb-7 ${cfg.ui.drawerBg} ${cfg.ui.panelBorder}`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold sm:text-2xl">
                  Dwarf Planets &amp; Galaxies
                </h2>
                <p className="text-xs font-semibold text-white/65 sm:text-sm">
                  Visit tiny icy worlds or giant swirling star galaxies!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setOpen(false);
                }}
                aria-label="Close drawer"
                className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95 sm:min-h-[56px] sm:min-w-[56px]"
              >
                <ChevronDown className="h-6 w-6" strokeWidth={2.8} />
              </button>
            </div>

            {/* Giant Galaxies */}
            <div className="mb-4">
              <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-purple-200/80">
                🌌 Giant Galaxies
              </div>
              <div className="grid grid-cols-2 gap-3">
                {GALAXY_IDS.map((id) => {
                  const body = CELESTIAL_BODIES[id];
                  const visited = visitedIds.includes(id);

                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        unlockAudio();
                        playWhoosh();
                        flyToBody(id);
                      }}
                      className={`relative flex min-h-[86px] items-center gap-3 rounded-3xl border border-purple-300/25 px-4 py-2.5 text-left transition-colors ${cfg.ui.chipBg}`}
                    >
                      {visited && (
                        <span
                          className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow"
                          aria-hidden="true"
                        >
                          <Star className="h-3 w-3 fill-slate-900" />
                        </span>
                      )}
                      <PlanetOrb2D body={body} theme={theme} size={58} />
                      <div className="min-w-0">
                        <div className="truncate text-base font-extrabold text-white sm:text-lg">
                          {body.name}
                        </div>
                        <div className="text-[11px] font-semibold text-white/65">
                          Spiral Galaxy
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Dwarf Planets */}
            <div>
              <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-200/80">
                🪐 Little Dwarf Planets
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                {DWARF_PLANET_IDS.map((id) => {
                  const body = CELESTIAL_BODIES[id];
                  const visited = visitedIds.includes(id);

                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        unlockAudio();
                        playWhoosh();
                        flyToBody(id);
                      }}
                      className={`relative flex min-h-[96px] flex-col items-center justify-center gap-1 rounded-3xl border border-white/15 p-2.5 transition-colors sm:min-h-[116px] ${cfg.ui.chipBg}`}
                    >
                      {visited && (
                        <span
                          className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow"
                          aria-hidden="true"
                        >
                          <Star className="h-3 w-3 fill-slate-900" />
                        </span>
                      )}
                      <PlanetOrb2D body={body} theme={theme} size={60} />
                      <span className="text-sm font-extrabold text-white sm:text-base">
                        {body.name}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
