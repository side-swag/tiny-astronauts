import { motion } from 'framer-motion';
import { ArrowLeft, Star } from 'lucide-react';
import type { CelestialBody } from '../../data/types';
import { getBodyById, getMoonsOfBody } from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import { useAppStore } from '../../store/useAppStore';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { useSoundFX } from '../../hooks/useSoundFX';

interface MoonBubblesHUDProps {
  body: CelestialBody;
}

export function MoonBubblesHUD({ body }: MoonBubblesHUDProps) {
  const theme = useAppStore((s) => s.theme);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const flyToBody = useAppStore((s) => s.flyToBody);
  const { playWhoosh } = useSoundFX();
  const cfg = THEME_CONFIG[theme];

  // If currently visiting a moon, show a prominent "Back to Parent Planet" pill
  if (body.category === 'moon' && body.parentId) {
    const parent = getBodyById(body.parentId);
    return (
      <div className="pointer-events-auto flex items-center">
        <motion.button
          type="button"
          initial={{ x: -12, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            playWhoosh();
            flyToBody(parent.id);
          }}
          className={`flex min-h-[48px] shrink-0 items-center gap-2 rounded-full border pl-2 pr-4 text-sm font-extrabold backdrop-blur-md sm:min-h-[56px] sm:text-base ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.8} />
          <PlanetOrb2D body={parent} theme={theme} size={30} />
          <span>Back to {parent.name}</span>
        </motion.button>
      </div>
    );
  }

  const moons = getMoonsOfBody(body.id);
  if (moons.length === 0) return null;

  return (
    <div
      className="no-scrollbar pointer-events-auto flex max-w-full flex-nowrap items-center gap-2 overflow-x-auto py-0.5 sm:flex-wrap sm:overflow-visible"
      aria-label={`${body.name}'s moons`}
    >
      {moons.map((moon, idx) => {
        const visited = visitedIds.includes(moon.id);
        return (
          <motion.button
            key={moon.id}
            type="button"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 280,
              damping: 22,
              delay: idx * 0.06,
            }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              playWhoosh();
              flyToBody(moon.id);
            }}
            aria-label={`Visit moon ${moon.name}`}
            className={`relative flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-full border pl-1.5 pr-3.5 text-sm font-extrabold backdrop-blur-md sm:min-h-[56px] sm:gap-2 sm:pl-2 sm:pr-4 sm:text-base ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
          >
            <PlanetOrb2D body={moon} theme={theme} size={30} />
            <span className="whitespace-nowrap">{moon.name}</span>
            {visited && (
              <span
                className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-slate-900 sm:h-5 sm:w-5"
                aria-hidden="true"
              >
                <Star className="h-2.5 w-2.5 fill-slate-900 sm:h-3 sm:w-3" />
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
