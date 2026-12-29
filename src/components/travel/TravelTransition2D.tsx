import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FastForward,
  Hand,
  Navigation,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  getBodyById,
  getTravelDurationMs,
} from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { SpaceAvatar } from '../common/SpaceAvatar';
import { useNarrator } from '../../hooks/useNarrator';
import { useSoundFX } from '../../hooks/useSoundFX';

interface SpaceObject {
  id: string;
  kind: 'star' | 'asteroid' | 'comet';
  yPct: number;
  size: number;
  delay: number;
  duration: number;
  colorIdx: number;
  rotDir: number;
}

interface PopBurst {
  id: number;
  xPct: number;
  yPct: number;
  kind: 'star' | 'asteroid';
}

const TUTORIAL_STARS = [
  { xPct: 58, yPct: 38, label: 'Tap this star! (1/3)' },
  { xPct: 44, yPct: 62, label: 'Yay! Tap another! (2/3)' },
  { xPct: 66, yPct: 52, label: 'One more star! (3/3)' },
];

const STREAK_LINES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  top: `${((i * 17 + 4) % 94) + 2}%`,
  width: 55 + ((i * 37) % 125),
  duration: 0.48 + ((i * 13) % 9) * 0.08,
  delay: ((i * 19) % 10) * 0.12,
  opacity: 0.18 + ((i * 7) % 5) * 0.1,
}));

function buildFlightObjects(isLongTrip: boolean): SpaceObject[] {
  const starCount = isLongTrip ? 7 : 5;
  const asteroidCount = isLongTrip ? 6 : 4;
  const totalSec = isLongTrip ? 6.0 : 4.0;
  const objects: SpaceObject[] = [];

  for (let i = 0; i < starCount; i++) {
    objects.push({
      id: `star-${i}`,
      kind: 'star',
      yPct: 16 + ((i * 23) % 66),
      size: 68 + (i % 2) * 8,
      delay: 0.1 + (i / starCount) * (totalSec - 1.9),
      duration: 3.1 + (i % 3) * 0.35,
      colorIdx: i % 4,
      rotDir: i % 2 === 0 ? 1 : -1,
    });
  }

  for (let i = 0; i < asteroidCount; i++) {
    objects.push({
      id: `rock-${i}`,
      kind: 'asteroid',
      yPct: 20 + ((i * 29 + 11) % 62),
      size: 70 + (i % 3) * 8,
      delay: 0.3 + (i / asteroidCount) * (totalSec - 2.1),
      duration: 3.3 + (i % 2) * 0.45,
      colorIdx: i % 4,
      rotDir: i % 2 === 0 ? -1 : 1,
    });
  }

  objects.push({
    id: 'comet-0',
    kind: 'comet',
    yPct: 24,
    size: 46,
    delay: 0.7,
    duration: 2.1,
    colorIdx: 2,
    rotDir: 1,
  });

  if (isLongTrip) {
    objects.push({
      id: 'comet-1',
      kind: 'comet',
      yPct: 72,
      size: 42,
      delay: 2.9,
      duration: 2.2,
      colorIdx: 1,
      rotDir: -1,
    });
  }

  return objects;
}

export function TravelTransition2D() {
  const theme = useAppStore((s) => s.theme);
  const kidName = useAppStore((s) => s.kidName);
  const avatar = useAppStore((s) => s.avatar);
  const travelTargetId = useAppStore((s) => s.travelTargetId);
  const travelFromId = useAppStore((s) => s.travelFromId);
  const hasSeenStarTutorial = useAppStore((s) => s.hasSeenStarTutorial);
  const totalStarsBurst = useAppStore((s) => s.totalStarsBurst);
  const totalRocksBonked = useAppStore((s) => s.totalRocksBonked);
  const incrementStarsBurst = useAppStore((s) => s.incrementStarsBurst);
  const incrementRocksBonked = useAppStore((s) => s.incrementRocksBonked);
  const completeStarTutorial = useAppStore((s) => s.completeStarTutorial);
  const completeTravel = useAppStore((s) => s.completeTravel);

  const { speakTravel } = useNarrator();
  const { playTwinkle, playWhoosh, playBoop, playSuccess } = useSoundFX();

  const target = getBodyById(travelTargetId ?? 'earth');
  const origin = getBodyById(travelFromId ?? 'earth');
  const plan = useMemo(
    () => getTravelDurationMs(origin.id, target.id),
    [origin.id, target.id]
  );
  const flightObjects = useMemo(
    () => buildFlightObjects(plan.isLongTrip),
    [plan.isLongTrip]
  );

  const cfg = THEME_CONFIG[theme];

  // Snapshot whether this trip starts in tutorial mode so completing step 3 smoothly resumes flight
  const [isTutorialActive, setIsTutorialActive] = useState(
    () => !hasSeenStarTutorial
  );
  const [tutorialStep, setTutorialStep] = useState(0); // 0, 1, 2

  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [starsCaught, setStarsCaught] = useState(0);
  const [rocksBonked, setRocksBonked] = useState(0);
  const [bursts, setBursts] = useState<PopBurst[]>([]);
  const [progress, setProgress] = useState(0);
  const [rocketYPct, setRocketYPct] = useState(52);
  const [rocketBump, setRocketBump] = useState(false);

  const finishedRef = useRef(false);
  const announcedTripRef = useRef<string | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);

  // Stop any prior planet voice cleanly and play just the gentle rocket whoosh SFX (no travel voice!)
  useEffect(() => {
    const tripKey = `${origin.id}->${target.id}`;
    if (announcedTripRef.current !== tripKey) {
      announcedTripRef.current = tripKey;
      speakTravel(target, plan.isLongTrip);
      playWhoosh();
    }
  }, [origin.id, target, plan.isLongTrip, playWhoosh, speakTravel]);

  // Flight progress timer — PAUSED while the first-time 3-star hand tutorial is active!
  useEffect(() => {
    if (isTutorialActive) return;

    const start = performance.now();
    const startingProgress = progress;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, startingProgress + elapsed / plan.durationMs);
      setProgress(pct);
      if (pct >= 1) {
        if (!finishedRef.current) {
          finishedRef.current = true;
          completeTravel();
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
    // Only restart timer when tutorial completes or destination changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTutorialActive, plan.durationMs, completeTravel]);

  const handleTutorialTap = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const xPct = (e.clientX / window.innerWidth) * 100;
    const yPct = (e.clientY / window.innerHeight) * 100;

    playTwinkle();
    setStarsCaught((c) => c + 1);
    incrementStarsBurst(1);
    setBursts((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), xPct, yPct, kind: 'star' },
    ]);

    if (tutorialStep < 2) {
      setTutorialStep((s) => s + 1);
    } else {
      playSuccess();
      completeStarTutorial();
      setIsTutorialActive(false);
    }
  };

  const handleSteer = (e: React.PointerEvent<HTMLElement>) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const relativeY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setRocketYPct(Math.max(22, Math.min(80, relativeY)));
  };

  const handleTapObject = (
    obj: SpaceObject,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (poppedIds.includes(obj.id)) return;

    setPoppedIds((prev) => [...prev, obj.id]);
    const xPct = (e.clientX / window.innerWidth) * 100;
    const yPct = (e.clientY / window.innerHeight) * 100;

    if (obj.kind === 'star') {
      playTwinkle();
      setStarsCaught((c) => c + 1);
      incrementStarsBurst(1);
      setBursts((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), xPct, yPct, kind: 'star' },
      ]);
    } else if (obj.kind === 'asteroid') {
      playBoop();
      setRocksBonked((c) => c + 1);
      incrementRocksBonked(1);
      setRocketBump(true);
      window.setTimeout(() => setRocketBump(false), 320);
      setBursts((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), xPct, yPct, kind: 'asteroid' },
      ]);
    }
  };

  const handleSkip = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    completeTravel();
  };

  const remainingSec = Math.max(
    0,
    Math.ceil(((1 - progress) * plan.durationMs) / 1000)
  );
  const activeTutorialStar = TUTORIAL_STARS[tutorialStep];

  return (
    <div
      className="safe-area-pad relative z-20 flex h-full w-full flex-col justify-between overflow-hidden"
      role="status"
      aria-live="polite"
    >
      {/* Parallax Warp Streaks (paused softly during tutorial so kids focus calmly!) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {!isTutorialActive &&
          STREAK_LINES.map((line) => (
            <motion.span
              key={line.id}
              initial={{ x: '110vw' }}
              animate={{ x: '-30vw' }}
              transition={{
                duration: line.duration,
                delay: line.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute h-1 rounded-full"
              style={{
                top: line.top,
                width: `${line.width}px`,
                backgroundColor: cfg.starColors[line.id % 4],
                opacity: line.opacity,
                boxShadow: `0 0 10px ${cfg.starColors[line.id % 4]}`,
              }}
            />
          ))}
      </div>

      {/* Top Cockpit Navigation HUD */}
      <header className="relative z-30 flex flex-col gap-2">
        <div className="flex w-full items-center justify-between gap-2">
          {/* Trip & Lifetime Score Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold backdrop-blur-md sm:px-4 sm:py-2 sm:text-base ${cfg.ui.panelBg} ${cfg.ui.panelBorder}`}
              title={`Total stars popped: ${totalStarsBurst}`}
            >
              <Star className="h-4 w-4 fill-amber-300 text-amber-300 sm:h-5 sm:w-5" />
              <span>{starsCaught}</span>
              <span className="hidden text-xs font-bold text-white/55 md:inline">
                ({totalStarsBurst} all)
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold backdrop-blur-md sm:px-4 sm:py-2 sm:text-base ${cfg.ui.panelBg} ${cfg.ui.panelBorder}`}
              title={`Total rocks bonked: ${totalRocksBonked}`}
            >
              <span aria-hidden="true">🪨</span>
              <span>{rocksBonked}</span>
              <span className="hidden text-xs font-bold text-white/55 md:inline">
                ({totalRocksBonked} all)
              </span>
            </div>
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-extrabold backdrop-blur-md sm:flex ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.accentText}`}
            >
              <Navigation className="h-4 w-4" />
              <span>
                {isTutorialActive
                  ? 'Paused • Practice!'
                  : `${plan.label} • ${remainingSec}s`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            aria-label="Arrive now"
            className={`flex min-h-[48px] items-center gap-1.5 rounded-full border px-4 text-sm font-bold backdrop-blur-md active:scale-95 ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
          >
            <span className="hidden sm:inline">Arrive</span>
            <FastForward className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Trajectory Radar: Origin -> Live Rocket -> Target */}
        <div
          className={`mx-auto flex w-full max-w-xl items-center gap-3 rounded-full border px-3 py-1.5 backdrop-blur-md sm:px-4 ${cfg.ui.panelBg} ${cfg.ui.panelBorder}`}
        >
          <PlanetOrb2D body={origin} theme={theme} size={30} />
          <div className="relative h-2.5 flex-1 rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-pink-300 to-sky-300 transition-[width] duration-75"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-lg drop-shadow-md transition-[left] duration-75"
              style={{ left: `${Math.min(96, Math.max(4, progress * 100))}%` }}
            >
              🚀
            </span>
          </div>
          <PlanetOrb2D body={target} theme={theme} size={32} />
        </div>
      </header>

      {/* Main Steerable Flight Arena */}
      <main
        ref={arenaRef}
        onPointerDown={handleSteer}
        className="relative flex flex-1 items-center justify-center overflow-hidden"
      >
        {/* Heading */}
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="pointer-events-none absolute top-1 z-20 px-2 text-center sm:top-2"
        >
          <h1 className="text-2xl font-extrabold text-white drop-shadow-lg sm:text-4xl [@media(max-height:480px)]:text-xl">
            {isTutorialActive ? activeTutorialStar.label : `Zooming to ${target.name}!`}
          </h1>
          <p className={`text-xs font-bold sm:text-base [@media(max-height:480px)]:hidden ${cfg.ui.accentText}`}>
            {isTutorialActive
              ? 'Watch the pulsing star and tap it!'
              : 'Tap stars ⭐ • Bonk rocks 🪨 • Tap space to steer!'}
          </p>
        </motion.div>

        {/* Growing Target Planet Preview on Right */}
        <motion.div
          animate={{
            scale: isTutorialActive ? 0.45 : 0.45 + progress * 0.65,
            x: isTutorialActive ? '30vw' : `${32 - progress * 12}vw`,
            opacity: isTutorialActive ? 0.65 : 0.55 + progress * 0.42,
          }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none absolute z-10 drop-shadow-[0_0_40px_rgba(255,255,255,0.22)]"
        >
          <PlanetOrb2D body={target} theme={theme} size={220} />
        </motion.div>

        {/* Steerable Kid's Named Spaceship with Custom Avatar */}
        <motion.div
          animate={{
            top: `${rocketYPct}%`,
            rotate: rocketBump ? [0, -14, 10, 0] : 0,
            scale: rocketBump ? [1, 1.15, 0.96, 1] : 1,
          }}
          transition={{
            top: { type: 'spring', stiffness: 180, damping: 20 },
            rotate: { duration: 0.3 },
            scale: { duration: 0.3 },
          }}
          className="pointer-events-none absolute left-[6%] z-20 -translate-y-1/2 sm:left-[16%]"
          aria-hidden="true"
        >
          <div className="flex flex-col items-center">
            <span
              className={`mb-1 flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-white/85 pl-1 pr-2.5 py-0.5 font-display text-xs font-extrabold leading-none shadow-lg sm:pr-3 sm:text-sm ${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} ${cfg.ui.pillGlow}`}
            >
              <SpaceAvatar avatar={avatar} headOnly size={22} />
              <span>{getDisplayKidName(kidName)}</span>
            </span>
            <svg
              width="136"
              height="84"
              viewBox="0 0 160 100"
              className="w-28 sm:w-36"
            >
              <motion.path
                d="M 42 42 L 4 50 L 42 58 Z"
                fill={cfg.spaceship.flame}
                animate={{
                  scaleX: isTutorialActive ? [0.6, 0.72, 0.6] : [0.85, 1.38, 0.92],
                }}
                transition={{ duration: 0.18, repeat: Infinity }}
                style={{ transformOrigin: '42px 50px' }}
              />
              <path d="M 44 45 L 18 50 L 44 55 Z" fill="#fef08a" />
              <path d="M 66 34 L 44 18 L 54 42 Z" fill={cfg.spaceship.trim} />
              <path d="M 66 66 L 44 82 L 54 58 Z" fill={cfg.spaceship.trim} />
              <ellipse cx="86" cy="50" rx="46" ry="20" fill={cfg.spaceship.hull} />
              <path d="M 118 35 Q 148 50 118 65 Z" fill={cfg.spaceship.trim} />
              <circle
                cx="96"
                cy="48"
                r="10"
                fill={cfg.spaceship.windowGlow}
                stroke={cfg.spaceship.trim}
                strokeWidth="3.5"
              />
              <circle cx="92" cy="44" r="3" fill="#ffffff" opacity="0.85" />
            </svg>
          </div>
        </motion.div>

        {/* FIRST-TIME VISUAL 3-STAR HAND TUTORIAL (pauses flight calmly!) */}
        {isTutorialActive && activeTutorialStar && (
          <motion.div
            key={`tut-${tutorialStep}`}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            style={{
              left: `${activeTutorialStar.xPct}%`,
              top: `${activeTutorialStar.yPct}%`,
            }}
            className="absolute z-40 -translate-x-1/2 -translate-y-1/2"
          >
            <button
              type="button"
              onPointerDown={handleTutorialTap}
              aria-label={`Tap tutorial star ${tutorialStep + 1} of 3`}
              className="relative flex h-24 w-24 items-center justify-center rounded-full focus:outline-none active:scale-90"
            >
              {/* Pulsing target halo */}
              <motion.span
                animate={{ scale: [0.9, 1.38, 0.9], opacity: [0.75, 0.15, 0.75] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="absolute inset-0 rounded-full border-4 border-amber-300 bg-amber-300/20"
                aria-hidden="true"
              />
              <Star className="h-14 w-14 fill-amber-300 text-yellow-100 drop-shadow-[0_0_24px_rgba(253,224,71,1)]" />
              {/* Bouncing pointing hand icon */}
              <motion.span
                aria-hidden="true"
                animate={{ x: [8, -2, 8], y: [10, 0, 10] }}
                transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -bottom-6 -right-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 shadow-2xl"
              >
                <Hand className="h-7 w-7 -rotate-12" strokeWidth={2.6} />
              </motion.span>
            </button>
          </motion.div>
        )}

        {/* Normal Flight Objects (Stars, Asteroids, Comets) start once tutorial completes */}
        {!isTutorialActive &&
          flightObjects.map((obj) => {
            if (poppedIds.includes(obj.id)) return null;

            if (obj.kind === 'comet') {
              return (
                <motion.div
                  key={obj.id}
                  initial={{ x: '68vw', y: -10 }}
                  animate={{ x: '-68vw', y: 36 }}
                  transition={{
                    duration: obj.duration,
                    delay: obj.delay,
                    ease: 'linear',
                  }}
                  style={{ top: `${obj.yPct}%` }}
                  className="pointer-events-none absolute z-10 flex items-center"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4 rounded-full bg-sky-200 shadow-[0_0_20px_rgba(125,211,252,0.9)]" />
                  <span className="h-1.5 w-20 rounded-full bg-gradient-to-r from-sky-200/80 to-transparent" />
                </motion.div>
              );
            }

            return (
              <motion.button
                key={obj.id}
                type="button"
                onPointerDown={(e) => handleTapObject(obj, e)}
                initial={{ x: '62vw', rotate: 0, scale: 0.9 }}
                animate={{
                  x: '-62vw',
                  rotate: 360 * obj.rotDir,
                  scale: [0.92, 1.12, 0.96],
                }}
                transition={{
                  duration: obj.duration,
                  delay: obj.delay,
                  ease: 'linear',
                }}
                aria-label={
                  obj.kind === 'star'
                    ? 'Tap twinkling star'
                    : 'Bonk friendly asteroid rock'
                }
                style={{
                  top: `${obj.yPct}%`,
                  width: `${obj.size}px`,
                  height: `${obj.size}px`,
                }}
                className="absolute z-30 flex min-h-[68px] min-w-[68px] items-center justify-center rounded-full focus:outline-none active:scale-90"
              >
                {obj.kind === 'star' ? (
                  <Star
                    className="h-10 w-10 drop-shadow-[0_0_16px_rgba(253,224,71,0.95)]"
                    style={{
                      color: cfg.starColors[obj.colorIdx],
                      fill: cfg.starColors[obj.colorIdx],
                    }}
                  />
                ) : (
                  <svg viewBox="0 0 64 64" className="h-12 w-12 drop-shadow-lg">
                    <path
                      d="M32 6 C46 5, 58 14, 58 29 C58 44, 48 56, 33 57 C17 58, 7 48, 6 33 C5 18, 16 7, 32 6 Z"
                      fill={
                        theme === 'clay'
                          ? '#a79bb8'
                          : theme === 'storybook'
                            ? '#8c7ca8'
                            : '#7b8799'
                      }
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="2.5"
                    />
                    <circle cx="24" cy="24" r="6" fill="rgba(0,0,0,0.22)" />
                    <circle cx="42" cy="36" r="8" fill="rgba(0,0,0,0.2)" />
                    <circle cx="26" cy="44" r="4" fill="rgba(0,0,0,0.18)" />
                    <circle cx="38" cy="19" r="3" fill="rgba(255,255,255,0.25)" />
                  </svg>
                )}
              </motion.button>
            );
          })}

        {/* Joyful Burst Effects */}
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.45, opacity: 1 }}
              animate={{ scale: 2.1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42 }}
              style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
              className="pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-1/2"
            >
              {b.kind === 'star' ? (
                <Sparkles className="h-12 w-12 text-amber-200" />
              ) : (
                <span className="text-3xl font-extrabold text-pink-200 drop-shadow">
                  BOING!
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* Compact Mobile Trip Badge Footer */}
      <footer className="relative z-20 flex items-center justify-center pb-1 sm:hidden">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold backdrop-blur-md ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.accentText}`}
        >
          <Navigation className="h-3.5 w-3.5" />
          {isTutorialActive
            ? `Practice ${tutorialStep + 1}/3`
            : `${plan.label} • ${remainingSec}s left`}
        </span>
      </footer>
    </div>
  );
}
