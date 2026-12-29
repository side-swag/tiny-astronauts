import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { VisualTheme } from '../../data/types';
import { THEME_CONFIG } from '../../data/themes';
import { getDisplayKidName, useAppStore } from '../../store/useAppStore';
import { SpaceAvatar } from '../common/SpaceAvatar';

interface KidSpaceshipProps {
  theme: VisualTheme;
  arrivalKey: string;
  planetRadius: number;
  hasRings?: boolean;
  onTap: (clientX?: number, clientY?: number) => void;
  onRecenter: () => void;
}

export function KidSpaceship({
  theme,
  arrivalKey,
  planetRadius,
  hasRings = false,
  onTap,
  onRecenter,
}: KidSpaceshipProps) {
  const kidName = useAppStore((s) => s.kidName);
  const avatar = useAppStore((s) => s.avatar);
  const displayName = getDisplayKidName(kidName);
  const { size, camera } = useThree();
  const isPortrait = size.width < size.height * 0.92;
  const shipRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const arrivalProgressRef = useRef<number>(0);
  const hopTimerRef = useRef<number>(0);

  const themeCfg = THEME_CONFIG[theme];
  const shipColors = themeCfg.spaceship;

  useEffect(() => {
    arrivalProgressRef.current = 0;
  }, [arrivalKey]);

  const geos = useMemo(
    () => ({
      hull: new THREE.CapsuleGeometry(0.28, 0.56, 12, 20),
      nose: new THREE.ConeGeometry(0.28, 0.34, 20),
      fin: new THREE.BoxGeometry(0.06, 0.28, 0.32),
      windowRing: new THREE.TorusGeometry(0.14, 0.032, 10, 22),
      windowGlass: new THREE.CircleGeometry(0.13, 20),
      flame: new THREE.ConeGeometry(0.18, 0.42, 14),
    }),
    []
  );

  const mats = useMemo(
    () => ({
      hull: new THREE.MeshStandardMaterial({
        color: shipColors.hull,
        roughness: shipColors.roughness,
        metalness: shipColors.metalness,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: shipColors.trim,
        roughness: shipColors.roughness * 0.9,
        metalness: shipColors.metalness,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: shipColors.windowGlow,
        emissive: new THREE.Color(shipColors.windowGlow),
        emissiveIntensity: theme === 'clay' ? 0.35 : 0.75,
        roughness: 0.15,
        metalness: 0.1,
      }),
      flame: new THREE.MeshBasicMaterial({
        color: shipColors.flame,
        transparent: true,
        opacity: 0.9,
      }),
    }),
    [shipColors, theme]
  );

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hopTimerRef.current = 0.6;
    onTap(e.clientX, e.clientY);
  };

  const handleBadgeClick = () => {
    hopTimerRef.current = 0.45;
    onRecenter();
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (arrivalProgressRef.current < 1) {
      arrivalProgressRef.current = Math.min(
        1,
        arrivalProgressRef.current + dt / 1.45
      );
    }
    const p = arrivalProgressRef.current;
    const ease = 1 - Math.pow(1 - p, 3);

    const ringFactor = hasRings ? 0.55 : 0;
    const aspect = Math.max(0.35, size.width / Math.max(1, size.height));
    const fovRad = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const parkZ = isPortrait ? 2.2 : 2.0;
    const distFromCam = Math.max(2.5, camera.position.z - parkZ);
    const visibleHalfWidth = Math.tan(fovRad / 2) * aspect * distFromCam;

    // Guaranteed inside left screen margin on ALL widths (360px, 817px, 1024px, 1280px+)
    const safeLandscapeX = -Math.min(2.65, visibleHalfWidth * 0.68);
    const parkX = isPortrait ? -Math.min(planetRadius * 0.62, visibleHalfWidth * 0.52) : safeLandscapeX;
    const parkY = isPortrait
      ? -planetRadius * (1.26 + ringFactor * 0.14)
      : -0.92;

    const startX = parkX - 2.2;
    const startY = parkY - 1.8;
    const startZ = parkZ + 2.2;

    let hopY = 0;
    let hopRoll = 0;
    if (hopTimerRef.current > 0) {
      hopTimerRef.current = Math.max(0, hopTimerRef.current - dt);
      const hp = hopTimerRef.current / 0.6;
      hopY = Math.sin(hp * Math.PI) * 0.25;
      hopRoll = Math.sin(hp * Math.PI * 2) * 0.18;
    }

    if (shipRef.current) {
      shipRef.current.position.set(
        THREE.MathUtils.lerp(startX, parkX, ease),
        THREE.MathUtils.lerp(startY, parkY, ease) + hopY,
        THREE.MathUtils.lerp(startZ, parkZ, ease)
      );

      shipRef.current.rotation.set(
        -0.14,
        0.72 + (1 - ease) * 0.35,
        -0.38 + hopRoll
      );
    }

    if (flameRef.current) {
      const thrustScale = p < 1 ? 1.35 + Math.sin(t * 28) * 0.16 : 0.38;
      flameRef.current.scale.set(0.85, thrustScale, 0.85);
    }
  });

  return (
    <group ref={shipRef} scale={0.38} onPointerDown={handlePointerDown}>
      {/* Main Hull */}
      <mesh geometry={geos.hull} material={mats.hull} />

      {/* Cute Nose Cone */}
      <mesh
        geometry={geos.nose}
        material={mats.trim}
        position={[0, 0.58, 0]}
      />

      {/* Side Rocket Fins */}
      <mesh
        geometry={geos.fin}
        material={mats.trim}
        position={[0.26, -0.34, 0]}
        rotation={[0, Math.PI / 2, -0.25]}
      />
      <mesh
        geometry={geos.fin}
        material={mats.trim}
        position={[-0.26, -0.34, 0]}
        rotation={[0, Math.PI / 2, 0.25]}
      />
      <mesh
        geometry={geos.fin}
        material={mats.trim}
        position={[0, -0.34, 0.26]}
        rotation={[0.25, 0, 0]}
      />

      {/* Cozy Porthole Window */}
      <mesh
        geometry={geos.windowRing}
        material={mats.trim}
        position={[0, 0.18, 0.27]}
      />
      <mesh
        geometry={geos.windowGlass}
        material={mats.glass}
        position={[0, 0.18, 0.275]}
      />

      {/* Engine Flame */}
      <mesh
        ref={flameRef}
        geometry={geos.flame}
        material={mats.flame}
        position={[0, -0.74, 0]}
        rotation={[Math.PI, 0, 0]}
      />

      {/* Clickable Avatar + Name Pill (tapping recenters the planet view!) */}
      <Html
        position={[-0.02, 1.42, 0]}
        center
        zIndexRange={[15, 0]}
        style={{ pointerEvents: 'auto', userSelect: 'none' }}
      >
        <button
          type="button"
          onClick={handleBadgeClick}
          aria-label={`Recenter view on ${displayName}'s rocket`}
          title="Tap to recenter view"
          className="group flex flex-col items-center focus:outline-none active:scale-90"
        >
          <div
            className={`flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-white/90 pl-0.5 pr-2.5 py-0.5 font-display text-xs font-extrabold leading-none shadow-lg transition-transform group-hover:scale-105 ${themeCfg.ui.chipActiveBg} ${themeCfg.ui.chipActiveText} ${themeCfg.ui.pillGlow}`}
          >
            <SpaceAvatar avatar={avatar} headOnly size={22} />
            <span>{displayName}</span>
          </div>
          <span
            aria-hidden="true"
            className="-mt-[3px] h-2 w-2 rotate-45 border-b-2 border-r-2 border-white/90"
            style={{ backgroundColor: shipColors.trim }}
          />
        </button>
      </Html>
    </group>
  );
}
