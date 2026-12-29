import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { CELESTIAL_BODIES } from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { SpaceAvatar } from '../common/SpaceAvatar';

interface OrbitSpec {
  id: string;
  rx: number; // in SVG 1000x580 coordinates
  ry: number;
  cxOffset: number; // subtle elliptical focus offset
  size: number;
  speedDegPerSec: number;
  initialAngleDeg: number;
}

// Styled readable toy-scale ellipses around the Sun at (500, 290) with generous spacing so labels stay crisp
const ORBIT_SPECS: OrbitSpec[] = [
  { id: 'mercury', rx: 118, ry: 66, cxOffset: 8, size: 32, speedDegPerSec: 16, initialAngleDeg: 205 },
  { id: 'venus', rx: 166, ry: 94, cxOffset: 6, size: 40, speedDegPerSec: 12.2, initialAngleDeg: 325 },
  { id: 'earth', rx: 218, ry: 122, cxOffset: 8, size: 44, speedDegPerSec: 9.4, initialAngleDeg: 18 },
  { id: 'mars', rx: 268, ry: 150, cxOffset: 12, size: 38, speedDegPerSec: 7.4, initialAngleDeg: 145 },
  { id: 'jupiter', rx: 330, ry: 182, cxOffset: 10, size: 60, speedDegPerSec: 4.9, initialAngleDeg: 265 },
  { id: 'saturn', rx: 388, ry: 212, cxOffset: 14, size: 62, speedDegPerSec: 3.7, initialAngleDeg: 52 },
  { id: 'uranus', rx: 436, ry: 238, cxOffset: 10, size: 46, speedDegPerSec: 2.8, initialAngleDeg: 192 },
  { id: 'neptune', rx: 478, ry: 260, cxOffset: 14, size: 44, speedDegPerSec: 2.1, initialAngleDeg: 315 },
];

const VIEW_W = 1000;
const VIEW_H = 580;
const SUN_X = 500;
const SUN_Y = 290;

interface EllipticalSolarSystemProps {
  markerAnchorId: string;
  onSelectPlanet: (id: string) => void;
}

export function EllipticalSolarSystem({
  markerAnchorId,
  onSelectPlanet,
}: EllipticalSolarSystemProps) {
  const theme = useAppStore((s) => s.theme);
  const kidName = useAppStore((s) => s.kidName);
  const avatar = useAppStore((s) => s.avatar);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const cfg = THEME_CONFIG[theme];

  const [elapsedSec, setElapsedSec] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoveredRef = useRef<string | null>(null);

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Only pause gently when directly hovering a planet button so clicking is effortless
      if (!hoveredRef.current) {
        setElapsedSec((prev) => prev + dt);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const sunBody = CELESTIAL_BODIES.sun;
  const sunVisited = visitedIds.includes('sun');
  const sunHere = markerAnchorId === 'sun';

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-x-auto overflow-y-hidden no-scrollbar px-2">
      {/* Scaled coordinate stage so all 8 elliptical orbits stay crisp and proportional */}
      <div className="relative aspect-[1000/580] w-full min-w-[640px] max-w-[1040px]">
        {/* SVG Elliptical Orbit Tracks */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          aria-hidden="true"
        >
          {/* Subtle decorative asteroid belt dots between Mars & Jupiter */}
          <ellipse
            cx={SUN_X + 11}
            cy={SUN_Y}
            rx={298}
            ry={166}
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="5"
            strokeDasharray="2 12"
          />

          {ORBIT_SPECS.map((spec) => (
            <ellipse
              key={spec.id}
              cx={SUN_X + spec.cxOffset}
              cy={SUN_Y}
              rx={spec.rx}
              ry={spec.ry}
              fill="none"
              stroke={cfg.ui.mapOrbitStroke}
              strokeWidth={markerAnchorId === spec.id ? 2.8 : 1.6}
              strokeDasharray={markerAnchorId === spec.id ? 'none' : '6 6'}
              opacity={markerAnchorId === spec.id ? 0.9 : 0.65}
            />
          ))}
        </svg>

        {/* Center Sun Button */}
        <button
          type="button"
          onClick={() => onSelectPlanet('sun')}
          aria-label="Fly to Sun"
          style={{
            left: `${(SUN_X / VIEW_W) * 100}%`,
            top: `${(SUN_Y / VIEW_H) * 100}%`,
          }}
          className="group absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
        >
          {sunHere && (
            <span className="pointer-events-none absolute -top-9 flex items-center gap-1 whitespace-nowrap rounded-full border border-white/85 bg-amber-300 pl-0.5 pr-2 py-0.5 font-display text-[11px] font-extrabold text-slate-900 shadow-lg">
              <SpaceAvatar avatar={avatar} headOnly size={18} />
              {getDisplayKidName(kidName)}
            </span>
          )}
          <div className="animate-sun-glow transition-transform group-hover:scale-110">
            <PlanetOrb2D body={sunBody} theme={theme} size={82} />
          </div>
          {sunVisited && (
            <span className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow">
              <Star className="h-3 w-3 fill-slate-900" />
            </span>
          )}
          <span className="mt-0.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-extrabold text-amber-100 backdrop-blur-sm">
            Sun
          </span>
        </button>

        {/* All 8 Orbiting Planets */}
        {ORBIT_SPECS.map((spec) => {
          const body = CELESTIAL_BODIES[spec.id];
          const visited = visitedIds.includes(spec.id);
          const isHere = markerAnchorId === spec.id;
          const angleRad =
            ((spec.initialAngleDeg + elapsedSec * spec.speedDegPerSec) *
              Math.PI) /
            180;
          const px = SUN_X + spec.cxOffset + Math.cos(angleRad) * spec.rx;
          const py = SUN_Y + Math.sin(angleRad) * spec.ry;
          const isHovered = hoveredId === spec.id;
          // Depth cue: planets along bottom arc render slightly in front; hovered/current sits on top
          const zIndex = isHovered ? 50 : isHere ? 40 : Math.round(10 + (py / VIEW_H) * 20);

          return (
            /* Outer wrapper owns CSS positioning & centering so Framer Motion scale never overwrites translate */
            <div
              key={spec.id}
              style={{
                left: `${(px / VIEW_W) * 100}%`,
                top: `${(py / VIEW_H) * 100}%`,
                zIndex,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <motion.button
                type="button"
                onClick={() => onSelectPlanet(spec.id)}
                onMouseEnter={() => setHoveredId(spec.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === spec.id ? null : cur))}
                onFocus={() => setHoveredId(spec.id)}
                onBlur={() => setHoveredId((cur) => (cur === spec.id ? null : cur))}
                whileHover={{ scale: 1.14 }}
                whileTap={{ scale: 0.92 }}
                aria-label={`Fly to ${body.name}${visited ? ', visited' : ''}`}
                className="group relative flex min-h-[52px] min-w-[52px] flex-col items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
              >
                {isHere && (
                  <span className="pointer-events-none absolute -top-8 flex items-center gap-1 whitespace-nowrap rounded-full border border-white/90 bg-amber-300 pl-0.5 pr-2 py-0.5 font-display text-[11px] font-extrabold text-slate-900 shadow-lg">
                    <SpaceAvatar avatar={avatar} headOnly size={18} />
                    {getDisplayKidName(kidName)}
                  </span>
                )}
                <PlanetOrb2D body={body} theme={theme} size={spec.size} />
                {visited && (
                  <span
                    className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full border border-white bg-amber-400 text-slate-900 shadow"
                    aria-hidden="true"
                  >
                    <Star className="h-3 w-3 fill-slate-900" />
                  </span>
                )}
                <span
                  className={`mt-0.5 rounded-full px-2 py-0.5 text-[11px] font-extrabold shadow backdrop-blur-sm ${
                    isHere
                      ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText}`
                      : 'bg-black/45 text-white'
                  }`}
                >
                  {body.name}
                </span>
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
