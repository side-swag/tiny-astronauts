import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Star } from 'lucide-react';
import { CELESTIAL_BODIES, DWARF_PLANET_IDS } from '../../data/celestialBodies';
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
          {/* Soft scrim to tap-dismiss */}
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
            aria-label="Dwarf planets drawer"
            className={`fixed inset-x-0 bottom-0 z-40 mx-auto max-w-4xl rounded-t-[2.25rem] border-x border-t p-5 pb-7 text-white shadow-2xl backdrop-blur-xl ${cfg.ui.drawerBg} ${cfg.ui.panelBorder}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  Little Dwarf Planets
                </h2>
                <p className="text-xs font-semibold text-white/65 sm:text-sm">
                  Tap a tiny icy friend to visit!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setOpen(false);
                }}
                aria-label="Close dwarf planets drawer"
                className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95"
              >
                <ChevronDown className="h-6 w-6" strokeWidth={2.8} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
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
                    className={`relative flex min-h-[124px] flex-col items-center justify-center gap-1 rounded-3xl border border-white/15 p-3 transition-colors ${cfg.ui.chipBg}`}
                  >
                    {visited && (
                      <span
                        className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow"
                        aria-hidden="true"
                      >
                        <Star className="h-3.5 w-3.5 fill-slate-900" />
                      </span>
                    )}
                    <PlanetOrb2D body={body} theme={theme} size={74} />
                    <span className="text-base font-extrabold text-white sm:text-lg">
                      {body.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
