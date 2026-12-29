import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Hand,
  Sparkles,
  Trophy,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as THREE from 'three';
import { getBodyById, getNextTourBodyId } from '../../data/celestialBodies';
import { THEME_CONFIG } from '../../data/themes';
import type { VisualTheme } from '../../data/types';
import { useAppStore } from '../../store/useAppStore';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { AudioController } from '../common/AudioController';
import { ParentGateButton } from '../common/ParentGate';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { PlanetMesh } from './PlanetMesh';
import { GalaxySwirlScene } from './GalaxySwirlScene';
import { KidSpaceship } from './KidSpaceship';
import { MoonBubblesHUD } from './MoonBubblesHUD';
import { useNarrator } from '../../hooks/useNarrator';
import { unlockAudio, useSoundFX } from '../../hooks/useSoundFX';

const ARRIVAL_LOCK_MS = 1500;
const COMBO_WINDOW_MS = 1100;

interface BoopPopup {
  id: number;
  value: number;
  xPct: number;
  yPct: number;
  tilt: number;
}

/** Lightweight, strictly disposed 3D starfield background inside Canvas */
function SpaceStars({ theme }: { theme: VisualTheme }) {
  const starColors = THEME_CONFIG[theme].starColors;

  const { geometry, material } = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Keep all stars well behind the planet even at maximum zoom-out on portrait phones
      const r = 46 + ((i * 37) % 100) * 0.32;
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - 2 * (((i * 29) % 420) / 420));
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      tmpColor.set(starColors[i % starColors.length]);
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const m = new THREE.PointsMaterial({
      size: theme === 'nasa' ? 0.14 : 0.18,
      vertexColors: true,
      transparent: true,
      opacity: theme === 'clay' ? 0.78 : 0.92,
      sizeAttenuation: true,
      depthWrite: false,
    });

    return { geometry: g, material: m };
  }, [starColors, theme]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <points geometry={geometry} material={material} />;
}

interface ZoomCommand {
  factor: number; // < 1 zooms in, > 1 zooms out
  seq: number;
}

/** Automatically frames the planet + rings + rocket inside ANY viewport aspect & enforces safe bounded zoom */
function ResponsiveCameraRig({
  planetRadius,
  hasRings,
  isGalaxy,
  recenterVersion,
  zoomCommand,
  controlsRef,
}: {
  planetRadius: number;
  hasRings: boolean;
  isGalaxy: boolean;
  recenterVersion: number;
  zoomCommand: ZoomCommand | null;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}) {
  const { camera, size } = useThree();
  const boundsRef = useRef({ minDist: 4.5, maxDist: 16 });
  const targetDistRef = useRef<number | null>(null);
  const scratchDirRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const aspect = Math.max(0.35, size.width / Math.max(1, size.height));
    const isPortrait = aspect < 0.92;
    const isShortLandscape = !isPortrait && size.height <= 480;
    const fovRad = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const halfV = Math.tan(fovRad / 2);
    const halfH = halfV * aspect;

    const halfSpan = isGalaxy
      ? 4.4
      : hasRings
        ? planetRadius * 2.1
        : planetRadius * 1.15;
    const marginH = isPortrait ? 1.24 : isShortLandscape ? 1.55 : 1.38;
    const marginV = isPortrait ? 1.85 : isShortLandscape ? 1.48 : 1.32;

    const distH = (halfSpan * marginH) / halfH;
    const distV = (halfSpan * marginV) / halfV;
    const idealZ = Math.max(isPortrait ? 10.5 : isGalaxy ? 10.0 : 8.2, distH, distV);

    // Safe zoom bounds: close enough to admire details without clipping inside, far enough to keep planet prominent
    const minDist = Math.max(
      isGalaxy ? 4.8 : planetRadius * (hasRings ? 2.4 : 1.75),
      idealZ * 0.56
    );
    const maxDist = Math.max(idealZ * 1.48, planetRadius * 6.5);
    boundsRef.current = { minDist, maxDist };
    targetDistRef.current = null;

    camera.position.set(0, isPortrait ? 0.15 : isGalaxy ? 1.6 : 0.3, idealZ);
    camera.lookAt(0, isPortrait ? -0.15 : 0, 0);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.set(0, isPortrait ? -0.15 : 0, 0);
      controlsRef.current.minDistance = minDist;
      controlsRef.current.maxDistance = maxDist;
      controlsRef.current.update();
    }
  }, [camera, size.width, size.height, planetRadius, hasRings, isGalaxy, recenterVersion, controlsRef]);

  // Let manual pinch/wheel zoom immediately override any in-flight button zoom animation
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancelLerp = () => {
      targetDistRef.current = null;
    };
    controls.addEventListener('start', cancelLerp);
    return () => controls.removeEventListener('start', cancelLerp);
  }, [controlsRef]);

  useEffect(() => {
    if (!zoomCommand) return;
    const target = controlsRef.current?.target ?? new THREE.Vector3();
    const curDist = camera.position.distanceTo(target);
    const { minDist, maxDist } = boundsRef.current;
    const base = targetDistRef.current ?? curDist;
    targetDistRef.current = THREE.MathUtils.clamp(
      base * zoomCommand.factor,
      minDist,
      maxDist
    );
  }, [zoomCommand, camera, controlsRef]);

  useFrame((_, delta) => {
    if (targetDistRef.current === null) return;
    const target = controlsRef.current?.target;
    if (!target) return;

    const dir = scratchDirRef.current.subVectors(camera.position, target);
    const curDist = dir.length();
    if (curDist < 0.001) {
      targetDistRef.current = null;
      return;
    }

    const alpha = 1 - Math.exp(-Math.min(delta, 0.05) * 12);
    const nextDist = THREE.MathUtils.lerp(curDist, targetDistRef.current, alpha);
    dir.normalize().multiplyScalar(nextDist);
    camera.position.copy(target).add(dir);

    if (Math.abs(nextDist - targetDistRef.current) < 0.03) {
      targetDistRef.current = null;
    }
  });

  return null;
}

/** Graceful WebGL fallback boundary so kids still get a joyful experience */
interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function PlanetOrbitView() {
  const theme = useAppStore((s) => s.theme);
  const currentBodyId = useAppStore((s) => s.currentBodyId);
  const newlyUnlockedId = useAppStore((s) => s.newlyUnlockedId);
  const recordVisit = useAppStore((s) => s.recordVisit);
  const clearNewlyUnlocked = useAppStore((s) => s.clearNewlyUnlocked);
  const goToMap = useAppStore((s) => s.goToMap);
  const flyToBody = useAppStore((s) => s.flyToBody);

  const { speakGreeting, speakFact, stop } = useNarrator();
  const { playBoop, playClick, playSuccess, playWhoosh } = useSoundFX();

  const body = getBodyById(currentBodyId);
  const nextBodyId = getNextTourBodyId(body.id);
  const nextBody = getBodyById(nextBodyId);
  const cfg = THEME_CONFIG[theme];

  const [controlsUnlocked, setControlsUnlocked] = useState(false);
  const [showFactBubble, setShowFactBubble] = useState(false);
  const [showTapHint, setShowTapHint] = useState(true);
  const [boopCount, setBoopCount] = useState(0);
  const [boopPopups, setBoopPopups] = useState<BoopPopup[]>([]);
  const [isTextureLoading, setIsTextureLoading] = useState(false);
  const [webglLost, setWebglLost] = useState(false);
  const [recenterVersion, setRecenterVersion] = useState(0);
  const [zoomCommand, setZoomCommand] = useState<ZoomCommand | null>(null);
  const visitedIds = useAppStore((s) => s.visitedIds);
  const isVisited = visitedIds.includes(body.id);

  const factTimerRef = useRef<number | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lastBoopAtRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const nextPopupIdRef = useRef<number>(1);
  const isNewVisitRef = useRef<boolean>(false);
  const visitRecordedForRef = useRef<string | null>(null);

  // Arrival lock + Greeting + Visit Trophy on planet entry
  // Uses a short scheduled timeout so React StrictMode double-mounts cleanly cancel Pass 1 and run Pass 2 strictly ONCE!
  useEffect(() => {
    setControlsUnlocked(false);
    setShowFactBubble(false);
    setShowTapHint(true);
    setBoopCount(0);
    setBoopPopups([]);
    if (body.category === 'galaxy') {
      setIsTextureLoading(false);
    }
    comboRef.current = 0;
    lastBoopAtRef.current = 0;

    if (visitRecordedForRef.current !== body.id) {
      visitRecordedForRef.current = body.id;
      isNewVisitRef.current = recordVisit(body.id);
    }
    const isNew = isNewVisitRef.current;

    const greetTimer = window.setTimeout(() => {
      speakGreeting(body, isNew);
    }, 120);

    const chimeTimer = isNew
      ? window.setTimeout(() => playSuccess(), 380)
      : null;

    const lockTimer = window.setTimeout(
      () => setControlsUnlocked(true),
      ARRIVAL_LOCK_MS
    );

    return () => {
      window.clearTimeout(greetTimer);
      if (chimeTimer !== null) window.clearTimeout(chimeTimer);
      window.clearTimeout(lockTimer);
    };
  }, [body, recordVisit, speakGreeting, playSuccess]);

  // Dedicated auto-clear timer so the Visit Trophy celebration toast NEVER gets stuck
  useEffect(() => {
    if (!newlyUnlockedId) return;
    const timer = window.setTimeout(() => {
      clearNewlyUnlocked();
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [newlyUnlockedId, clearNewlyUnlocked]);

  useEffect(() => {
    return () => {
      stop();
      if (factTimerRef.current !== null) {
        window.clearTimeout(factTimerRef.current);
      }
    };
  }, [stop]);

  const handleBoop = (clientX?: number, clientY?: number) => {
    unlockAudio();
    playBoop();
    setShowTapHint(false);
    setBoopCount((c) => c + 1);

    // Escalate +1 -> +2 -> +3 -> ... -> +n on rapid consecutive boops!
    const now = performance.now();
    const nextCombo =
      now - lastBoopAtRef.current <= COMBO_WINDOW_MS ? comboRef.current + 1 : 1;
    lastBoopAtRef.current = now;
    comboRef.current = nextCombo;

    const w = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const h = typeof window !== 'undefined' ? window.innerHeight : 720;
    const jitterX = ((nextCombo % 3) - 1) * 4.5;
    const baseXPct = clientX !== undefined ? (clientX / w) * 100 : 50;
    const baseYPct = clientY !== undefined ? (clientY / h) * 100 : 46;
    const xPct = Math.max(14, Math.min(86, baseXPct + jitterX));
    const yPct = Math.max(18, Math.min(78, baseYPct - 4));
    const tilt = ((nextCombo % 2 === 0 ? 1 : -1) * (4 + Math.min(10, nextCombo * 2)));
    const id = nextPopupIdRef.current++;

    setBoopPopups((prev) => [
      ...prev.slice(-7),
      { id, value: nextCombo, xPct, yPct, tilt },
    ]);

    window.setTimeout(() => {
      setBoopPopups((prev) => prev.filter((p) => p.id !== id));
    }, 900);
  };

  const handleRecenter = () => {
    unlockAudio();
    playClick();
    setZoomCommand(null);
    setRecenterVersion((v) => v + 1);
  };

  const handleZoom = (factor: number) => {
    unlockAudio();
    playClick();
    setZoomCommand((prev) => ({ factor, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleFact = () => {
    unlockAudio();
    playClick();
    speakFact(body);
    setShowFactBubble(true);
    if (factTimerRef.current !== null) {
      window.clearTimeout(factTimerRef.current);
    }
    // Generous read-along duration for the richer multi-sentence facts
    factTimerRef.current = window.setTimeout(() => {
      setShowFactBubble(false);
    }, 10500);
  };

  const handleBackToMap = () => {
    unlockAudio();
    playClick();
    stop();
    goToMap();
  };

  const handleNextPlanet = () => {
    unlockAudio();
    playWhoosh();
    stop();
    flyToBody(nextBodyId);
  };

  const fallback2D = (
    <div className="flex h-full w-full items-center justify-center">
      <motion.button
        type="button"
        onClick={(e) => handleBoop(e.clientX, e.clientY)}
        whileTap={{ scale: 0.9, rotate: -6 }}
        animate={{ y: [-8, 8, -8] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        aria-label={`Tap ${body.name}`}
        className="focus:outline-none"
      >
        <PlanetOrb2D body={body} theme={theme} size={260} />
      </motion.button>
    </div>
  );

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 3D R3F Canvas Layer — touch-action: none locks page scroll */}
      <div
        className="touch-canvas-lock absolute inset-0 z-10 h-full w-full transition-[background] duration-500"
        style={{ background: cfg.backdropGradient }}
      >
        {webglLost ? (
          fallback2D
        ) : (
          <CanvasErrorBoundary fallback={fallback2D}>
            <Canvas
              dpr={[1, 2]}
              shadows={false}
              camera={{ position: [0, 0.3, 8.2], fov: 44, near: 0.1, far: 160 }}
              gl={{
                antialias: true,
                powerPreference: 'high-performance',
                alpha: true,
              }}
              onCreated={({ gl }) => {
                const canvas = gl.domElement;
                canvas.addEventListener(
                  'webglcontextlost',
                  (ev) => {
                    ev.preventDefault();
                    setWebglLost(true);
                  },
                  false
                );
              }}
            >
              {/* Theme-aware lighting budget: 1 ambient + 1 key directional (+ rim/glow) */}
              <ambientLight
                intensity={cfg.ambientLightIntensity}
                color={cfg.ambientLightColor}
              />
              <directionalLight
                position={[6, 5, 6]}
                intensity={cfg.keyLightIntensity}
                color={cfg.keyLightColor}
              />
              {cfg.enableRimGlow && (
                <directionalLight
                  position={[-7, -2, -5]}
                  intensity={cfg.rimLightIntensity}
                  color={cfg.rimLightColor}
                />
              )}

              <ResponsiveCameraRig
                planetRadius={body.visualRadius}
                hasRings={Boolean(body.ringColor)}
                isGalaxy={body.category === 'galaxy'}
                recenterVersion={recenterVersion}
                zoomCommand={zoomCommand}
                controlsRef={controlsRef}
              />

              <SpaceStars theme={theme} />

              {body.category === 'galaxy' ? (
                <GalaxySwirlScene
                  body={body}
                  theme={theme}
                  onBoop={handleBoop}
                />
              ) : (
                <PlanetMesh
                  body={body}
                  theme={theme}
                  onBoop={handleBoop}
                  onLoadingChange={setIsTextureLoading}
                />
              )}

              <KidSpaceship
                theme={theme}
                arrivalKey={body.id}
                planetRadius={body.visualRadius}
                hasRings={Boolean(body.ringColor)}
                onTap={handleBoop}
                onRecenter={handleRecenter}
              />

              <OrbitControls
                ref={controlsRef}
                enabled={controlsUnlocked}
                enableDamping
                dampingFactor={0.05}
                enableZoom={controlsUnlocked}
                zoomSpeed={0.75}
                enablePan={false}
                minPolarAngle={Math.PI * 0.22}
                maxPolarAngle={Math.PI * 0.78}
              />
            </Canvas>
          </CanvasErrorBoundary>
        )}
      </div>

      {/* 2D HUD Overlay Layer */}
      <div className="safe-area-pad pointer-events-none relative z-20 flex h-full w-full flex-col justify-between gap-2">
        {/* Top HUD Bar — balanced 2-row stack on portrait phones, sleek single row on tablets/landscape */}
        <header className="flex w-full flex-col gap-2">
          <div className="flex w-full items-center justify-between gap-2">
            <div className="pointer-events-auto flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleBackToMap}
                aria-label="Back to solar system map"
                className={`landscape-btn flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-2 rounded-full border px-3 text-base font-extrabold backdrop-blur-md transition-transform active:scale-95 sm:min-h-[56px] sm:px-5 ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
                <span className="hidden sm:inline">Map</span>
              </button>

              {/* Current Planet Name Badge + Subtle Non-Clickable Visit Trophy Stamp */}
              <div
                className={`landscape-btn pointer-events-none flex min-h-[48px] min-w-0 items-center gap-1.5 rounded-full border px-3.5 backdrop-blur-md sm:min-h-[56px] sm:gap-2 sm:px-5 ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.panelShadow}`}
              >
                <span className="shrink-0 text-lg sm:text-xl" aria-hidden="true">
                  {body.badgeEmoji}
                </span>
                <span className="truncate text-base font-extrabold text-white sm:text-2xl">
                  {body.name}
                </span>
                {isVisited && (
                  <span
                    className="ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-300/25 text-amber-300 ring-1 ring-amber-300/50 sm:h-7 sm:w-7"
                    title={`${body.name} visited trophy`}
                    aria-label={`${body.name} visited trophy`}
                  >
                    <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.6} />
                  </span>
                )}
                {boopCount > 0 && (
                  <span className="ml-0.5 shrink-0 rounded-full bg-pink-400/25 px-2 py-0.5 text-xs font-extrabold text-pink-200">
                    +{boopCount}
                  </span>
                )}
              </div>
            </div>

            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ThemeSwitcher />
              <AudioController />
              <ParentGateButton />
            </div>
          </div>
        </header>

        {/* High-Res Planet Skeleton Loader (visible while NASA textures generate!) */}
        <AnimatePresence>
          {isTextureLoading && !webglLost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              aria-live="polite"
              className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center gap-4"
            >
              <div className="relative flex h-44 w-44 items-center justify-center sm:h-60 sm:w-60">
                {/* Spinning orbit ring shimmer */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 animate-spin rounded-full border-4 border-white/10 border-t-sky-300/80"
                  style={{ animationDuration: '1.1s' }}
                />
                {/* Soft glowing planet silhouette */}
                <span
                  aria-hidden="true"
                  className="h-32 w-32 animate-pulse rounded-full blur-[2px] sm:h-44 sm:w-44"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${body.accentColor ?? '#ffffff'}88 0%, ${body.color}cc 55%, ${body.secondaryColor ?? '#0f172a'}aa 100%)`,
                    boxShadow: `0 0 48px ${body.atmosphereColor ?? body.color}55`,
                  }}
                />
              </div>
              <span
                className={`rounded-full border px-4 py-1.5 text-sm font-extrabold text-white/90 backdrop-blur-md ${cfg.ui.panelBg} ${cfg.ui.panelBorder}`}
              >
                Painting {body.name}…
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center-Top Brief Non-Clickable Visit Trophy Toast & Fact Bubble */}
        <div className="pointer-events-none flex flex-1 flex-col items-center justify-between py-1 px-2">
          <div className="flex flex-col items-center gap-2">
            <AnimatePresence>
              {newlyUnlockedId === body.id && (
                <motion.div
                  initial={{ scale: 0.72, y: -12, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.88, y: -10, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  aria-live="polite"
                  className="pointer-events-none flex select-none items-center gap-2 rounded-full border border-amber-200/70 bg-amber-300/20 px-3.5 py-1 text-xs font-extrabold text-amber-100 backdrop-blur-md sm:text-sm"
                >
                  <Trophy className="h-4 w-4 text-amber-300" strokeWidth={2.5} />
                  <span>{body.name} Trophy Earned!</span>
                  <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showFactBubble && (
                <motion.button
                  type="button"
                  onClick={() => setShowFactBubble(false)}
                  initial={{ scale: 0.88, y: 10, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.92, y: 6, opacity: 0 }}
                  aria-label="Tap to close fun fact"
                  className={`pointer-events-auto max-w-sm rounded-3xl border px-5 py-3.5 text-center text-base font-bold leading-snug text-white backdrop-blur-xl sm:max-w-xl sm:px-6 sm:py-4 sm:text-xl [@media(max-height:480px)]:max-w-lg [@media(max-height:480px)]:px-4 [@media(max-height:480px)]:py-2 [@media(max-height:480px)]:text-sm ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.panelShadow}`}
                >
                  “{body.funFact}”
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Subtle Tap-to-Boop Hint Pill positioned cleanly below the planet */}
          <AnimatePresence>
            {showTapHint && controlsUnlocked && !showFactBubble && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 0.92, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-1 text-xs font-bold text-white/95 backdrop-blur-sm sm:gap-2 sm:px-4 sm:py-1.5 sm:text-sm"
              >
                <Hand className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
                <span>Tap {body.name} to boop • Drag to spin!</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right-Side Bounded Zoom In / Out Buttons (alongside natural pinch & scroll wheel!) */}
        {!webglLost && (
          <div
            className={`pointer-events-auto fixed right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1.5 rounded-full border p-1.5 backdrop-blur-md sm:right-5 ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.panelShadow}`}
            role="group"
            aria-label="Zoom controls"
          >
            <button
              type="button"
              onClick={() => handleZoom(0.8)}
              aria-label="Zoom in"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-90 sm:h-12 sm:w-12"
            >
              <ZoomIn className="h-5 w-5" strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.25)}
              aria-label="Zoom out"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-90 sm:h-12 sm:w-12"
            >
              <ZoomOut className="h-5 w-5" strokeWidth={2.6} />
            </button>
          </div>
        )}

        {/* Bottom HUD Bar — compact horizontal moon strip + clean Fact/Next row on mobile */}
        <footer className="flex w-full flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          {/* Mobile Moon Strip sits cleanly above Fact / Next */}
          <div className="w-full sm:hidden">
            <MoonBubblesHUD body={body} />
          </div>

          <div className="pointer-events-auto flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-2.5">
            <motion.button
              type="button"
              onClick={handleFact}
              whileTap={{ scale: 0.93 }}
              className={`landscape-btn flex min-h-[54px] shrink-0 items-center gap-2 rounded-full px-5 text-base font-extrabold sm:min-h-[60px] sm:gap-2.5 sm:px-6 sm:text-lg ${cfg.ui.primaryBtn}`}
            >
              <Volume2 className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.6} />
              <span>Fact!</span>
            </motion.button>

            {/* Desktop/Landscape Moon Bubbles inline beside Fact! */}
            <div className="hidden sm:flex">
              <MoonBubblesHUD body={body} />
            </div>

            {/* Mobile Next Button on right of same bottom row */}
            <motion.button
              type="button"
              onClick={handleNextPlanet}
              whileTap={{ scale: 0.93 }}
              aria-label={`Next planet: ${nextBody.name}`}
              className={`flex min-h-[54px] shrink-0 items-center gap-2 rounded-full border pl-4 pr-2.5 text-sm font-extrabold backdrop-blur-md sm:hidden ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
            >
              <span>Next: {nextBody.name}</span>
              <PlanetOrb2D body={nextBody} theme={theme} size={28} />
              <ArrowRight className="h-4 w-4" strokeWidth={2.8} />
            </motion.button>
          </div>

          {/* Desktop/Landscape Next Button on right edge */}
          <div className="pointer-events-auto hidden shrink-0 items-center justify-end sm:flex">
            <motion.button
              type="button"
              onClick={handleNextPlanet}
              whileTap={{ scale: 0.93 }}
              aria-label={`Next planet: ${nextBody.name}`}
              className={`landscape-btn flex min-h-[60px] items-center gap-2.5 rounded-full border pl-5 pr-3 text-lg font-extrabold backdrop-blur-md [@media(max-height:480px)]:text-base ${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`}
            >
              <span>Next: {nextBody.name}</span>
              <PlanetOrb2D body={nextBody} theme={theme} size={34} />
              <ArrowRight className="h-5 w-5" strokeWidth={2.8} />
            </motion.button>
          </div>
        </footer>
      </div>

      {/* Floating +1 / +n Rapid Boop Combo Popups */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
        <AnimatePresence>
          {boopPopups.map((popup) => {
            const isBigCombo = popup.value >= 5;
            const isMidCombo = popup.value >= 2;
            const colorClass = isBigCombo
              ? 'from-yellow-200 via-pink-300 to-sky-300 text-slate-900 ring-2 ring-white/90'
              : isMidCombo
                ? 'from-amber-300 to-pink-400 text-slate-900 ring-2 ring-white/80'
                : 'from-amber-200 to-yellow-300 text-slate-900';
            const sizeClass = isBigCombo
              ? 'text-3xl sm:text-4xl px-4 py-1'
              : isMidCombo
                ? 'text-2xl sm:text-3xl px-3.5 py-0.5'
                : 'text-xl sm:text-2xl px-3 py-0.5';

            return (
              <motion.div
                key={popup.id}
                initial={{
                  scale: 0.4,
                  opacity: 0,
                  y: 12,
                  rotate: popup.tilt - 6,
                }}
                animate={{
                  scale: isBigCombo ? 1.25 : 1.08,
                  opacity: 1,
                  y: -48,
                  rotate: popup.tilt,
                }}
                exit={{ scale: 0.85, opacity: 0, y: -88 }}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 22,
                  opacity: { duration: 0.25 },
                }}
                style={{
                  left: `${popup.xPct}%`,
                  top: `${popup.yPct}%`,
                }}
                className={`fixed -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r font-display font-extrabold shadow-[0_8px_24px_rgba(0,0,0,0.35)] ${colorClass} ${sizeClass}`}
              >
                +{popup.value}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
