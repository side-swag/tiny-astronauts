import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { CelestialBody, VisualTheme } from '../../data/types';

interface GalaxySwirlSceneProps {
  body: CelestialBody;
  theme: VisualTheme;
  onBoop: (clientX?: number, clientY?: number) => void;
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,250,235,0.9)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.18)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Lightweight, GPU-disposed 3D particle spiral galaxy (Milky Way / Andromeda).
 * Tapping triggers a playful swirl boost + radiant core shimmer!
 */
export function GalaxySwirlScene({ body, theme, onBoop }: GalaxySwirlSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreInnerRef = useRef<THREE.Sprite>(null);
  const coreHaloRef = useRef<THREE.Sprite>(null);
  const swirlBoostRef = useRef<number>(0);

  const isAndromeda = body.id === 'andromeda';
  const count = theme === 'nasa' ? 3600 : 2600;

  const spriteTex = useMemo(() => createStarSpriteTexture(), []);
  useEffect(() => () => spriteTex.dispose(), [spriteTex]);

  const { geometry, material } = useMemo(() => {
    const rand = mulberry32(isAndromeda ? 98765 : 12345);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const arms = isAndromeda ? 3 : 4;
    const maxRadius = isAndromeda ? 4.4 : 4.0;

    const coreColor = new THREE.Color(body.accentColor ?? '#fde68a');
    const midColor = new THREE.Color(body.color);
    const outerColor = new THREE.Color(body.secondaryColor ?? '#a78bfa');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const rNorm = Math.pow(rand(), 1.6);
      const r = rNorm * maxRadius;
      const armIdx = i % arms;
      const baseAngle = (armIdx / arms) * Math.PI * 2;
      const spinAngle = r * (isAndromeda ? 1.15 : 1.45);
      const scatter = (rand() - 0.5) * (0.28 + rNorm * 0.72);
      const scatterZ = (rand() - 0.5) * (0.55 * (1 - rNorm * 0.75) + 0.14);

      const angle = baseAngle + spinAngle + scatter;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = scatterZ;
      positions[i * 3 + 2] = Math.sin(angle) * r;

      if (rNorm < 0.25) {
        tmp.copy(coreColor).lerp(midColor, rNorm / 0.25);
      } else {
        tmp.copy(midColor).lerp(outerColor, (rNorm - 0.25) / 0.75);
      }
      // Subtle random sparkle variation
      if (rand() > 0.88) {
        tmp.lerp(new THREE.Color('#ffffff'), 0.65);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const m = new THREE.PointsMaterial({
      size: theme === 'clay' ? 0.22 : theme === 'storybook' ? 0.19 : 0.14,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: theme === 'clay' ? 0.92 : 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    return { geometry: g, material: m };
  }, [body.accentColor, body.color, body.secondaryColor, count, isAndromeda, spriteTex, theme]);

  // Dreamy soft additive sprite core (NO hard sphere edge!)
  const coreInnerMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: spriteTex,
        color: new THREE.Color('#fffdf5'),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [spriteTex]
  );

  const coreHaloMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: spriteTex,
        color: new THREE.Color(body.accentColor ?? '#fde68a'),
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [body.accentColor, spriteTex]
  );

  // Invisible generous hit sphere so kids can effortlessly tap anywhere on the galaxy to boop!
  const hitGeo = useMemo(() => new THREE.SphereGeometry(2.6, 16, 16), []);
  const hitMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useEffect(() => {
    return () => {
      coreInnerMat.dispose();
      coreHaloMat.dispose();
      hitGeo.dispose();
      hitMat.dispose();
    };
  }, [coreInnerMat, coreHaloMat, hitGeo, hitMat]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    swirlBoostRef.current = 1.0;
    onBoop(e.clientX, e.clientY);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (swirlBoostRef.current > 0) {
      swirlBoostRef.current = Math.max(0, swirlBoostRef.current - dt * 1.1);
    }
    const boost = swirlBoostRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y += dt * (0.18 + boost * 2.2);
      const pulse = 1 + Math.sin(boost * Math.PI) * 0.14;
      groupRef.current.scale.setScalar(pulse);
    }

    const innerScale = 2.4 + Math.sin(t * 2.2) * 0.16 + boost * 0.85;
    const haloScale = 5.4 + Math.sin(t * 1.6) * 0.35 + boost * 1.4;
    if (coreInnerRef.current) {
      coreInnerRef.current.scale.set(innerScale, innerScale, 1);
    }
    if (coreHaloRef.current) {
      coreHaloRef.current.scale.set(haloScale, haloScale, 1);
    }
  });

  return (
    <group
      ref={groupRef}
      rotation={[isAndromeda ? 0.58 : 0.48, 0, body.axialTilt ?? 0.35]}
    >
      <points geometry={geometry} material={material} />
      <sprite ref={coreHaloRef} material={coreHaloMat} scale={[5.4, 5.4, 1]} />
      <sprite ref={coreInnerRef} material={coreInnerMat} scale={[2.4, 2.4, 1]} />
      <mesh
        geometry={hitGeo}
        material={hitMat}
        onPointerDown={handlePointerDown}
      />
    </group>
  );
}
