import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Palette, Check } from 'lucide-react';
import { THEME_CONFIG, THEME_ORDER } from '../../data/themes';
import { CELESTIAL_BODIES } from '../../data/celestialBodies';
import type { VisualTheme } from '../../data/types';
import { useAppStore } from '../../store/useAppStore';
import { useSoundFX } from '../../hooks/useSoundFX';
import { PlanetOrb2D } from './PlanetOrb2D';

interface ThemeSwitcherProps {
  compact?: boolean;
  showLabelsOnMobile?: boolean;
}

/**
 * Clean, zero-reading corner visual look picker:
 * Shows a single friendly palette/sparkle button that opens 3 big Saturn preview bubbles
 * so toddlers simply pick the look they love without confusing words like "Clay / Story / Glow".
 */
export function ThemeSwitcher(_props: ThemeSwitcherProps) {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const { playThemePop, playClick } = useSoundFX();
  const [isOpen, setIsOpen] = useState(false);
  const lastSwitchRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const cfg = THEME_CONFIG[theme];

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [isOpen]);

  const handleSelect = (nextTheme: VisualTheme) => {
    const now = performance.now();
    if (now - lastSwitchRef.current < 250) return;
    lastSwitchRef.current = now;
    setTheme(nextTheme);
    playThemePop();
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative z-40">
      <button
        type="button"
        onClick={() => {
          playClick();
          setIsOpen((o) => !o);
        }}
        aria-expanded={isOpen}
        aria-label="Change planet look"
        title="Change planet look"
        className={`landscape-icon-btn flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border backdrop-blur-md transition-transform active:scale-95 sm:min-h-[56px] sm:min-w-[56px] ${
          isOpen
            ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} border-white/80 ${cfg.ui.pillGlow}`
            : `${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`
        }`}
      >
        <Palette className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            role="menu"
            aria-label="Pick a space look"
            className={`fixed right-3 top-[72px] z-50 flex max-w-[calc(100vw-24px)] items-center justify-center gap-2 rounded-3xl border p-2 backdrop-blur-xl sm:right-5 sm:top-[84px] sm:gap-2.5 sm:p-2.5 [@media(max-height:480px)]:top-[54px] ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.panelShadow}`}
          >
            {THEME_ORDER.map((id) => {
              const option = THEME_CONFIG[id];
              const active = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  aria-label={option.label}
                  onClick={() => handleSelect(id)}
                  className={`relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl border-2 transition-transform active:scale-90 sm:h-[84px] sm:w-[84px] ${
                    active
                      ? 'border-amber-300 bg-white/20 shadow-[0_0_20px_rgba(253,224,71,0.45)]'
                      : 'border-white/15 bg-black/25 hover:bg-white/10'
                  }`}
                  style={{ background: option.backdropGradient }}
                >
                  <PlanetOrb2D
                    body={CELESTIAL_BODIES.saturn}
                    theme={id}
                    size={60}
                  />
                  {active && (
                    <span
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-300 text-slate-900 shadow"
                      aria-hidden="true"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
