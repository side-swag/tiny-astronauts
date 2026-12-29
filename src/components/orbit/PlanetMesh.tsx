import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { CelestialBody, VisualTheme } from '../../data/types';
import { THEME_CONFIG } from '../../data/themes';
import {
  createPlanetTextures,
  disposePlanetTextures,
  type PlanetTextureBundle,
} from '../../utils/proceduralTextures';

interface PlanetMeshProps {
  body: CelestialBody;
  theme: VisualTheme;
  onBoop: (clientX?: number, clientY?: number) => void;
  onLoadingChange?: (loading: boolean) => void;
}

const SPARKLE_COUNT = 22;

function createRadialRingGeometry(
  innerRadius: number,
  outerRadius: number,
  thetaSegments = 72
): THREE.RingGeometry {
  const geom = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments, 1);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const uv = geom.attributes.uv as THREE.BufferAttribute;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radius = v3.length();
    const u = (radius - innerRadius) / Math.max(0.0001, outerRadius - innerRadius);
    uv.setXY(i, THREE.MathUtils.clamp(u, 0, 1), 0.5);
  }
  uv.needsUpdate = true;
  return geom;
}

export function PlanetMesh({
  body,
  theme,
  onBoop,
  onLoadingChange,
}: PlanetMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const sparkleGroupRef = useRef<THREE.Group>(null);

  // Tap reaction animation timer (0 = idle, >0 = active burst)
  const boopTimeRef = useRef<number>(0);
  const burstActiveRef = useRef<boolean>(false);
  const burstElapsedRef = useRef<number>(0);

  const themeCfg = THEME_CONFIG[theme];

  // Generate textures asynchronously for high-res NASA mode so the skeleton paints first
  const [bundleState, setBundleState] = useState<{
    key: string;
    bundle: PlanetTextureBundle;
  } | null>(null);
  const targetKey = `${body.id}:${theme}`;
  const textures = bundleState?.key === targetKey ? bundleState.bundle : null;

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let timerId = 0;
    let created: PlanetTextureBundle | null = null;

    if (theme === 'nasa') {
      onLoadingChange?.(true);
      // Let browser paint the glowing skeleton before computing the 768x384 fBM texture
      rafId = requestAnimationFrame(() => {
        timerId = window.setTimeout(() => {
          if (cancelled) return;
          created = createPlanetTextures(body, theme);
          if (cancelled) {
            disposePlanetTextures(created);
            created = null;
            return;
          }
          setBundleState({ key: targetKey, bundle: created });
          onLoadingChange?.(false);
        }, 24);
      });
    } else {
      created = createPlanetTextures(body, theme);
      setBundleState({ key: targetKey, bundle: created });
      onLoadingChange?.(false);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      if (created) {
        disposePlanetTextures(created);
        created = null;
      }
    };
  }, [body, theme, targetKey, onLoadingChange]);

  // Geometries memoized & strictly disposed
  const sphereGeometry = useMemo(
    () => new THREE.SphereGeometry(body.visualRadius, 48, 36),
    [body.visualRadius]
  );

  const glowGeometry = useMemo(
    () => new THREE.SphereGeometry(body.visualRadius * 1.16, 36, 28),
    [body.visualRadius]
  );

  const cloudGeometry = useMemo(
    () => new THREE.SphereGeometry(body.visualRadius * 1.028, 40, 32),
    [body.visualRadius]
  );

  const ringGeometry = useMemo(() => {
    if (!body.ringColor) return null;
    const inner = body.visualRadius * 1.28;
    const outer = body.visualRadius * 2.02;
    return createRadialRingGeometry(inner, outer, 72);
  }, [body.ringColor, body.visualRadius]);

  const sparkleGeo = useMemo(() => new THREE.OctahedronGeometry(0.11, 0), []);
  const sparkleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: body.atmosphereColor ?? '#fde68a',
        transparent: true,
        opacity: 0.95,
      }),
    [body.atmosphereColor]
  );

  useEffect(() => {
    return () => {
      sphereGeometry.dispose();
    };
  }, [sphereGeometry]);

  useEffect(() => {
    return () => {
      glowGeometry.dispose();
    };
  }, [glowGeometry]);

  useEffect(() => {
    return () => {
      cloudGeometry.dispose();
    };
  }, [cloudGeometry]);

  useEffect(() => {
    return () => {
      ringGeometry?.dispose();
    };
  }, [ringGeometry]);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
      sparkleMat.dispose();
    };
  }, [sparkleGeo, sparkleMat]);

  // Materials memoized & strictly disposed on theme/body change
  const planetMaterial = useMemo(() => {
    if (!textures) {
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(body.color),
        roughness: 0.72,
        metalness: 0,
        transparent: true,
        opacity: 0.35,
      });
    }
    if (body.category === 'star') {
      return new THREE.MeshStandardMaterial({
        map: textures.map,
        emissive: new THREE.Color(body.color),
        emissiveMap: textures.map,
        emissiveIntensity: theme === 'clay' ? 0.55 : theme === 'storybook' ? 0.9 : 1.15,
        roughness: themeCfg.planetRoughness,
        metalness: 0,
      });
    }
    return new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: themeCfg.planetBumpScale,
      roughness: themeCfg.planetRoughness,
      metalness: themeCfg.planetMetalness,
      emissive: new THREE.Color(body.color),
      emissiveIntensity: theme === 'clay' ? 0.08 : 0.03,
    });
  }, [
    body.category,
    body.color,
    textures,
    theme,
    themeCfg.planetBumpScale,
    themeCfg.planetMetalness,
    themeCfg.planetRoughness,
  ]);

  const ringMaterial = useMemo(() => {
    if (!body.ringColor || !textures?.ringMap) return null;
    return new THREE.MeshStandardMaterial({
      map: textures.ringMap,
      transparent: true,
      opacity: theme === 'clay' ? 0.92 : 0.95,
      side: THREE.DoubleSide,
      roughness: theme === 'clay' ? 0.9 : 0.48,
      metalness: theme === 'nasa' ? 0.12 : 0,
      depthWrite: false,
      emissive: new THREE.Color(body.ringColor),
      emissiveIntensity: theme === 'nasa' ? 0.16 : 0.06,
    });
  }, [body.ringColor, textures?.ringMap, theme]);

  const cloudMaterial = useMemo(() => {
    if (!textures?.cloudMap) return null;
    return new THREE.MeshStandardMaterial({
      map: textures.cloudMap,
      transparent: true,
      opacity: body.id === 'venus' ? 0.62 : 0.85,
      roughness: 0.92,
      metalness: 0,
      depthWrite: false,
    });
  }, [body.id, textures?.cloudMap]);

  const glowMaterial = useMemo(() => {
    const showGlow =
      body.category === 'star' || (themeCfg.enableRimGlow && body.hasAtmosphereGlow);
    if (!showGlow) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(body.atmosphereColor ?? body.color) },
        uOpacity: {
          value: body.category === 'star' ? 0.55 : themeCfg.rimGlowOpacity * 0.85,
        },
        uPower: { value: body.category === 'star' ? 2.6 : 3.4 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uPower;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          // Soft Fresnel falloff: peaks gently near the planet limb, zero at silhouette edge
          float ndotv = max(0.0, dot(-vNormal, vViewDir));
          float rim = pow(clamp(ndotv, 0.0, 1.0), uPower);
          gl_FragColor = vec4(uColor, rim * uOpacity);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [
    body.atmosphereColor,
    body.category,
    body.color,
    body.hasAtmosphereGlow,
    themeCfg.enableRimGlow,
    themeCfg.rimGlowOpacity,
  ]);

  useEffect(() => {
    return () => {
      planetMaterial.dispose();
    };
  }, [planetMaterial]);

  useEffect(() => {
    return () => {
      ringMaterial?.dispose();
    };
  }, [ringMaterial]);

  useEffect(() => {
    return () => {
      cloudMaterial?.dispose();
    };
  }, [cloudMaterial]);

  useEffect(() => {
    return () => {
      glowMaterial?.dispose();
    };
  }, [glowMaterial]);

  // Precompute deterministic sparkle burst directions
  const sparkleDirs = useMemo(() => {
    return Array.from({ length: SPARKLE_COUNT }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / SPARKLE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.sin(phi) * Math.sin(theta),
        Math.cos(phi)
      );
    });
  }, []);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    boopTimeRef.current = 0.95;
    burstActiveRef.current = true;
    burstElapsedRef.current = 0;
    onBoop(e.clientX, e.clientY);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const baseStretch = body.stretch ?? [1, 1, 1];

    // Gentle idle floating & Y-rotation
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.15) * 0.14;
    }

    let extraSpin = 0;
    let scaleX = baseStretch[0];
    let scaleY = baseStretch[1];
    let scaleZ = baseStretch[2];
    let pulseGlow = 1;

    if (boopTimeRef.current > 0) {
      boopTimeRef.current = Math.max(0, boopTimeRef.current - dt);
      const p = boopTimeRef.current; // 0.95 -> 0
      const env = Math.sin(p * Math.PI * 3.5) * p;

      if (body.boopReaction === 'wobble') {
        scaleX *= 1 + env * 0.16;
        scaleY *= 1 - env * 0.14;
        scaleZ *= 1 + env * 0.16;
      } else if (body.boopReaction === 'swirl') {
        extraSpin = p * 5.2;
        scaleX *= 1 + Math.sin(p * Math.PI) * 0.07;
        scaleY *= 1 + Math.sin(p * Math.PI) * 0.07;
        scaleZ *= 1 + Math.sin(p * Math.PI) * 0.07;
      } else if (body.boopReaction === 'shimmer') {
        pulseGlow = 1 + Math.sin(p * Math.PI * 5) * 0.45 * p + p * 0.35;
        scaleX *= 1 + env * 0.08;
        scaleY *= 1 + env * 0.08;
        scaleZ *= 1 + env * 0.08;
      } else if (body.boopReaction === 'glow') {
        pulseGlow = 1 + Math.sin(p * Math.PI) * 0.75;
        scaleX *= 1 + Math.sin(p * Math.PI) * 0.11;
        scaleY *= 1 + Math.sin(p * Math.PI) * 0.11;
        scaleZ *= 1 + Math.sin(p * Math.PI) * 0.11;
      }
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += dt * (0.24 + extraSpin);
      meshRef.current.scale.set(scaleX, scaleY, scaleZ);
    }

    if (cloudRef.current) {
      cloudRef.current.rotation.y += dt * (0.31 + extraSpin * 1.1);
      cloudRef.current.scale.set(scaleX, scaleY, scaleZ);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += dt * (0.08 + extraSpin * 0.3);
      if (ringMaterial) {
        ringMaterial.emissiveIntensity =
          (theme === 'nasa' ? 0.16 : 0.06) * pulseGlow;
      }
    }

    if (glowRef.current && glowMaterial) {
      const baseOp =
        body.category === 'star' ? 0.55 : themeCfg.rimGlowOpacity * 0.85;
      glowMaterial.uniforms.uOpacity.value = Math.min(0.95, baseOp * pulseGlow);
      glowRef.current.scale.set(
        baseStretch[0] * (1 + (pulseGlow - 1) * 0.1),
        baseStretch[1] * (1 + (pulseGlow - 1) * 0.1),
        baseStretch[2] * (1 + (pulseGlow - 1) * 0.1)
      );
    }

    if (body.category === 'star') {
      planetMaterial.emissiveIntensity =
        (theme === 'clay' ? 0.55 : theme === 'storybook' ? 0.9 : 1.15) *
        (0.95 + Math.sin(t * 2.2) * 0.08) *
        pulseGlow;
    } else if (boopTimeRef.current > 0) {
      planetMaterial.emissiveIntensity =
        (theme === 'clay' ? 0.08 : 0.03) + (pulseGlow - 1) * 0.24;
    } else {
      planetMaterial.emissiveIntensity = theme === 'clay' ? 0.08 : 0.03;
    }

    // Sparkle burst animation on tap
    if (sparkleGroupRef.current) {
      if (burstActiveRef.current) {
        burstElapsedRef.current += dt;
        const progress = burstElapsedRef.current / 0.85;
        if (progress >= 1) {
          burstActiveRef.current = false;
          sparkleGroupRef.current.visible = false;
        } else {
          sparkleGroupRef.current.visible = true;
          const ease = 1 - Math.pow(1 - progress, 3);
          const dist = body.visualRadius * (1.05 + ease * 1.15);
          const s = Math.max(0.01, (1 - progress) * 1.35);
          sparkleMat.opacity = 1 - progress;
          sparkleGroupRef.current.children.forEach((child, idx) => {
            const dir = sparkleDirs[idx];
            child.position.set(dir.x * dist, dir.y * dist, dir.z * dist);
            child.rotation.x += dt * 4;
            child.rotation.y += dt * 5;
            child.scale.setScalar(s);
          });
        }
      } else {
        sparkleGroupRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, body.axialTilt ?? 0]}>
      {/* Main Interactive Planet Sphere */}
      <mesh
        ref={meshRef}
        geometry={sphereGeometry}
        material={planetMaterial}
        onPointerDown={handlePointerDown}
      />

      {/* Independent swirling cloud layer (Earth & Venus in NASA Realistic mode) */}
      {cloudMaterial && (
        <mesh
          ref={cloudRef}
          geometry={cloudGeometry}
          material={cloudMaterial}
          raycast={() => null}
        />
      )}

      {/* Optional Translucent Atmosphere / Rim Glow */}
      {glowMaterial && (
        <mesh
          ref={glowRef}
          geometry={glowGeometry}
          material={glowMaterial}
          raycast={() => null}
        />
      )}

      {/* Optional Planetary Rings (Saturn, Uranus, Haumea) */}
      {ringGeometry && ringMaterial && (
        <mesh
          ref={ringRef}
          geometry={ringGeometry}
          material={ringMaterial}
          rotation={[Math.PI * 0.44, 0, 0]}
          onPointerDown={handlePointerDown}
        />
      )}

      {/* Shared-Geometry Tap Sparkle Burst */}
      <group ref={sparkleGroupRef} visible={false}>
        {sparkleDirs.map((_, idx) => (
          <mesh key={idx} geometry={sparkleGeo} material={sparkleMat} />
        ))}
      </group>
    </group>
  );
}
