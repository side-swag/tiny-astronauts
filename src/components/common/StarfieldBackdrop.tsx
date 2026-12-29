import { useMemo } from 'react';
import { THEME_CONFIG } from '../../data/themes';
import { useAppStore } from '../../store/useAppStore';

interface StarData {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  colorIndex: number;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function StarfieldBackdrop({ density = 42 }: { density?: number }) {
  const theme = useAppStore((s) => s.theme);
  const cfg = THEME_CONFIG[theme];

  const stars = useMemo<StarData[]>(() => {
    return Array.from({ length: density }, (_, i) => ({
      id: i,
      left: `${(seededRand(i * 3 + 1) * 98 + 1).toFixed(2)}%`,
      top: `${(seededRand(i * 3 + 2) * 96 + 2).toFixed(2)}%`,
      size: Math.round(seededRand(i * 3 + 3) * 4 + 2),
      delay: `${(seededRand(i * 5 + 7) * 4).toFixed(2)}s`,
      duration: `${(seededRand(i * 7 + 11) * 2.6 + 2.2).toFixed(2)}s`,
      colorIndex: i % 4,
    }));
  }, [density]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-[background] duration-500"
      style={{ background: cfg.backdropGradient }}
      aria-hidden="true"
    >
      {/* Soft ambient nebula puffs */}
      <div
        className="absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-500 sm:h-[28rem] sm:w-[28rem]"
        style={{ background: cfg.ui.mapNebulaA }}
      />
      <div
        className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full blur-3xl transition-colors duration-500 sm:h-[26rem] sm:w-[26rem]"
        style={{ background: cfg.ui.mapNebulaB }}
      />

      {/* Twinkling star dots */}
      {stars.map((star) => (
        <span
          key={star.id}
          className="absolute animate-twinkle rounded-full"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: cfg.starColors[star.colorIndex],
            animationDelay: star.delay,
            animationDuration: star.duration,
            boxShadow:
              star.size >= 4
                ? `0 0 ${star.size * 2.4}px ${cfg.starColors[star.colorIndex]}`
                : undefined,
          }}
        />
      ))}
    </div>
  );
}
