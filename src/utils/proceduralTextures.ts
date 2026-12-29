import * as THREE from 'three';
import type { CelestialBody, VisualTheme } from '../data/types';
import { THEME_CONFIG } from '../data/themes';

export interface PlanetTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  ringMap?: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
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

/** Seamless horizontal-wrap 2D hash for crisp planetary turbulence */
function hash2D(ix: number, iy: number, periodX: number, seed: number): number {
  const x = ((ix % periodX) + periodX) % periodX;
  let h = x * 374761393 + iy * 668265263 + seed * 1442695041;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(
  x: number,
  y: number,
  periodX: number,
  seed: number
): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);

  const v00 = hash2D(ix, iy, periodX, seed);
  const v10 = hash2D(ix + 1, iy, periodX, seed);
  const v01 = hash2D(ix, iy + 1, periodX, seed);
  const v11 = hash2D(ix + 1, iy + 1, periodX, seed);

  const a = v00 + (v10 - v00) * fx;
  const b = v01 + (v11 - v01) * fx;
  return a + (b - a) * fy;
}

function fbm(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise2D(u * fx, v * fy, Math.max(1, Math.round(fx)), seed + o * 97);
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

function adjustHexColor(
  hex: string,
  saturationScale: number,
  brightnessScale: number
): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  hsl.s = THREE.MathUtils.clamp(hsl.s * saturationScale, 0, 1);
  hsl.l = THREE.MathUtils.clamp(hsl.l * brightnessScale, 0.04, 0.96);
  c.setHSL(hsl.h, hsl.s, hsl.l);
  return `#${c.getHexString()}`;
}

function drawCrater(
  ctx: CanvasRenderingContext2D,
  bumpCtx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  darkColor: string,
  rimColor: string,
  theme: VisualTheme
) {
  const alpha = theme === 'clay' ? 0.55 : theme === 'storybook' ? 0.65 : 0.85;

  // Bright ejecta rays in NASA mode for bigger craters
  if (theme === 'nasa' && r > 14) {
    ctx.save();
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + (x % 1);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
      ctx.lineTo(x + Math.cos(ang) * r * 2.5, y + Math.sin(ang) * r * 2.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = alpha * 0.72;
  ctx.fillStyle = rimColor;
  ctx.beginPath();
  ctx.arc(x - r * 0.08, y - r * 0.08, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.fillStyle = darkColor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha * (theme === 'nasa' ? 0.24 : 0.35);
  ctx.fillStyle = rimColor;
  ctx.beginPath();
  ctx.arc(x + r * 0.14, y + r * 0.14, r * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  bumpCtx.save();
  bumpCtx.fillStyle = '#dcdcdc';
  bumpCtx.beginPath();
  bumpCtx.arc(x, y, r * 1.18, 0, Math.PI * 2);
  bumpCtx.fill();
  bumpCtx.fillStyle = '#323232';
  bumpCtx.beginPath();
  bumpCtx.arc(x, y, r * 0.86, 0, Math.PI * 2);
  bumpCtx.fill();
  bumpCtx.restore();
}

function generateRingTexture(
  body: CelestialBody,
  theme: VisualTheme
): THREE.CanvasTexture {
  const width = 512;
  const height = 16;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const themeCfg = THEME_CONFIG[theme];
  const primary = adjustHexColor(
    body.ringColor ?? '#f2d9a0',
    themeCfg.textureSaturation,
    themeCfg.textureBrightness
  );
  const secondary = adjustHexColor(
    body.ringSecondaryColor ?? '#d4a373',
    themeCfg.textureSaturation,
    themeCfg.textureBrightness
  );

  const grad = ctx.createLinearGradient(0, 0, width, 0);
  if (theme === 'clay') {
    grad.addColorStop(0.0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.12, secondary);
    grad.addColorStop(0.45, primary);
    grad.addColorStop(0.55, 'rgba(255,255,255,0.25)');
    grad.addColorStop(0.65, primary);
    grad.addColorStop(0.88, secondary);
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  } else if (theme === 'storybook') {
    grad.addColorStop(0.0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.08, secondary);
    grad.addColorStop(0.32, primary);
    grad.addColorStop(0.48, '#fffdf0');
    grad.addColorStop(0.56, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.66, primary);
    grad.addColorStop(0.84, secondary);
    grad.addColorStop(0.95, primary);
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  } else {
    // Detailed realistic ring profile: C ring, B ring, Cassini Division, A ring, Encke Gap, F ring
    grad.addColorStop(0.0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.08, 'rgba(180,165,140,0.18)');
    grad.addColorStop(0.2, secondary);
    grad.addColorStop(0.35, primary);
    grad.addColorStop(0.5, '#fffdf5');
    grad.addColorStop(0.56, 'rgba(0,0,0,0.03)'); // Cassini division
    grad.addColorStop(0.61, 'rgba(0,0,0,0.04)');
    grad.addColorStop(0.66, secondary);
    grad.addColorStop(0.8, primary);
    grad.addColorStop(0.86, 'rgba(0,0,0,0.12)'); // Encke gap
    grad.addColorStop(0.89, secondary);
    grad.addColorStop(0.95, 'rgba(255,250,235,0.28)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  if (theme === 'nasa') {
    for (let x = 40; x < width - 20; x += 3) {
      const ripple = Math.sin(x * 0.27) * Math.cos(x * 0.11);
      ctx.fillStyle =
        ripple > 0
          ? `rgba(255,252,240,${(0.14 * ripple).toFixed(3)})`
          : `rgba(20,15,10,${(-0.22 * ripple).toFixed(3)})`;
      ctx.fillRect(x, 0, 2, height);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Generates a swirling transparent cloud deck for Earth & Venus in NASA mode */
function generateCloudTexture(seed: number, density = 0.54): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const swirl = fbm(u + Math.sin(v * Math.PI * 5) * 0.05, v, 8, 5, 4, seed + 511);
      const alpha = THREE.MathUtils.clamp((swirl - density) * 3.1, 0, 0.88);
      const idx = (y * width + x) * 4;
      img.data[idx] = 250;
      img.data[idx + 1] = 252;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** High-detail procedural NASA-style equirectangular map using seamless fBM noise */
function renderNasaDetailedSurface(
  canvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  body: CelestialBody,
  seed: number
): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);

  const cBase = new THREE.Color(body.color);
  const cSec = new THREE.Color(body.secondaryColor ?? body.color);
  const cAcc = new THREE.Color(body.accentColor ?? '#ffffff');
  const tmp = new THREE.Color();

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = Math.abs(v - 0.5) * 2; // 0 equator -> 1 pole

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;
      let bumpVal = 128;

      if (body.surfacePattern === 'earth') {
        const cont = fbm(u, v, 5, 3, 5, seed);
        const detail = fbm(u, v, 14, 7, 3, seed + 13);
        if (lat > 0.86 - detail * 0.08) {
          tmp.set('#eef6ff');
          bumpVal = 170;
        } else if (cont > 0.51) {
          // Land: lush green lowlands -> warm desert tan -> snowy peaks
          const elev = (cont - 0.51) / 0.49;
          if (elev > 0.58) {
            tmp.set('#c4beb0').lerp(new THREE.Color('#f4f4f5'), (elev - 0.58) * 1.9);
          } else if (lat < 0.38 && detail > 0.52) {
            tmp.set('#c9a870');
          } else {
            tmp.set('#2c7a4b').lerp(new THREE.Color('#6f9952'), elev * 1.7);
          }
          bumpVal = 148 + Math.round(elev * 95);
        } else {
          // Ocean depth shading
          const depth = cont / 0.51;
          tmp.set('#0a2463').lerp(new THREE.Color('#1d6fd6'), depth * depth);
          bumpVal = 100;
        }
      } else if (body.surfacePattern === 'banded') {
        const warp = fbm(u, v, 6, 4, 3, seed) * 0.055;
        const band = Math.sin((v + warp) * Math.PI * (body.id === 'jupiter' ? 18 : 14));
        const micro = fbm(u, v * 3.5, 10, 4, 4, seed + 29);
        const mix = THREE.MathUtils.clamp((band * 0.5 + 0.5) * 0.72 + micro * 0.28, 0, 1);
        tmp.copy(cSec).lerp(cBase, mix);
        if (mix > 0.74) {
          tmp.lerp(cAcc, (mix - 0.74) * 2.1);
        }
        bumpVal = 112 + Math.round(mix * 36);
      } else if (body.surfacePattern === 'cloudy') {
        const warp = fbm(u, v, 6, 4, 4, seed) * 0.09;
        const swirl = fbm(u + warp, v, 8, 5, 4, seed + 41);
        tmp.copy(cSec).lerp(cBase, swirl);
        if (swirl > 0.62) tmp.lerp(cAcc, (swirl - 0.62) * 1.8);
        bumpVal = 120 + Math.round(swirl * 22);
      } else if (body.surfacePattern === 'sun') {
        const gran = fbm(u, v, 14, 7, 4, seed);
        const flare = fbm(u, v, 5, 3, 3, seed + 71);
        tmp.copy(cSec).lerp(cBase, gran).lerp(cAcc, Math.max(0, flare - 0.52) * 2.2);
        bumpVal = 128 + Math.round((gran - 0.5) * 40);
      } else if (body.surfacePattern === 'icy') {
        const n = fbm(u, v, 9, 5, 4, seed);
        tmp.copy(cSec).lerp(cBase, n * 0.85 + 0.15).lerp(cAcc, Math.max(0, n - 0.62) * 1.8);
        bumpVal = 108 + Math.round(n * 70);
      } else if (body.surfacePattern === 'heart') {
        const n = fbm(u, v, 8, 4, 4, seed);
        tmp.copy(cSec).lerp(cBase, n);
        bumpVal = 106 + Math.round(n * 74);
      } else {
        // Cratered rocky regolith (Mercury, Mars, Moon, Ceres, moons)
        const n = fbm(u, v, 10, 5, 5, seed);
        const macro = fbm(u, v, 4, 2, 3, seed + 83);
        tmp.copy(cSec).lerp(cBase, n * 0.72 + macro * 0.28);
        if (body.id === 'mars' && lat > 0.87 - n * 0.06) {
          tmp.set('#f1f5f9');
        }
        bumpVal = 84 + Math.round(n * 115);
      }

      img.data[idx] = Math.round(tmp.r * 255);
      img.data[idx + 1] = Math.round(tmp.g * 255);
      img.data[idx + 2] = Math.round(tmp.b * 255);
      img.data[idx + 3] = 255;

      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
}

export function createPlanetTextures(
  body: CelestialBody,
  theme: VisualTheme
): PlanetTextureBundle {
  const isNasa = theme === 'nasa';
  const width = isNasa ? 768 : 512;
  const height = isNasa ? 384 : 256;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const themeCfg = THEME_CONFIG[theme];
  const seed = hashString(`${body.id}`);
  const rand = mulberry32(seed);

  const baseColor = adjustHexColor(
    body.color,
    themeCfg.textureSaturation,
    themeCfg.textureBrightness
  );
  const secondary = adjustHexColor(
    body.secondaryColor ?? body.color,
    themeCfg.textureSaturation,
    themeCfg.textureBrightness * (isNasa ? 0.9 : 1.0)
  );
  const accent = adjustHexColor(
    body.accentColor ?? '#ffffff',
    themeCfg.textureSaturation,
    Math.min(1.12, themeCfg.textureBrightness)
  );

  if (isNasa) {
    renderNasaDetailedSurface(canvas, bumpCanvas, body, seed);

    // Add iconic planetary landmarks on top of fBM terrain
    if (body.id === 'jupiter') {
      ctx.save();
      ctx.translate(width * 0.62, height * 0.62);
      const spot = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
      spot.addColorStop(0, '#c2410c');
      spot.addColorStop(0.55, '#dc5a3a');
      spot.addColorStop(0.85, '#f2c19c');
      spot.addColorStop(1, 'rgba(242,193,156,0)');
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.ellipse(0, 0, 52, 29, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (body.id === 'neptune') {
      ctx.save();
      ctx.fillStyle = '#172554';
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(width * 0.42, height * 0.56, 40, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (body.surfacePattern === 'cratered') {
      if (body.id === 'mimas') {
        drawCrater(ctx, bumpCtx, width * 0.45, height * 0.42, 48, secondary, accent, theme);
      }
      const count = body.id === 'callisto' ? 54 : 34;
      for (let i = 0; i < count; i++) {
        const x = 22 + rand() * (width - 44);
        const y = 34 + rand() * (height - 68);
        const r = 5 + rand() * 20;
        drawCrater(ctx, bumpCtx, x, y, r, secondary, accent, theme);
      }
      if (body.id === 'ceres') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.48, 10, 0, Math.PI * 2);
        ctx.arc(width * 0.53, height * 0.5, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (body.surfacePattern === 'icy') {
      for (let i = 0; i < 28; i++) {
        const y0 = rand() * height;
        const y1 = rand() * height;
        ctx.save();
        ctx.strokeStyle = i % 2 === 0 ? secondary : '#ffffff';
        ctx.lineWidth = 1.6 + rand() * 1.4;
        ctx.globalAlpha = 0.58;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(
          width * 0.33,
          y0 + (rand() - 0.5) * 110,
          width * 0.66,
          y1 + (rand() - 0.5) * 110,
          width,
          y1
        );
        ctx.stroke();
        ctx.restore();
      }
    }

    if (body.surfacePattern === 'heart') {
      ctx.save();
      ctx.translate(width * 0.5, height * 0.54);
      ctx.scale(2.8, 2.8);
      ctx.fillStyle = '#f8f3ec';
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-18, 2, -22, -14, -10, -18);
      ctx.bezierCurveTo(-3, -20, 0, -12, 0, -10);
      ctx.bezierCurveTo(0, -12, 3, -20, 10, -18);
      ctx.bezierCurveTo(22, -14, 18, 2, 0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    map.anisotropy = 4;
    map.needsUpdate = true;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.ClampToEdgeWrapping;
    bumpMap.needsUpdate = true;

    const ringMap = body.ringColor ? generateRingTexture(body, theme) : undefined;
    const cloudMap =
      body.id === 'earth'
        ? generateCloudTexture(seed, 0.53)
        : body.id === 'venus'
          ? generateCloudTexture(seed, 0.36)
          : undefined;

    return { map, bumpMap, ringMap, cloudMap };
  }

  // === CLAY TOY & STORYBOOK ARTISTIC MODES ===
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, width, height);

  const poleGrad = ctx.createLinearGradient(0, 0, 0, height);
  poleGrad.addColorStop(0, secondary);
  poleGrad.addColorStop(0.24, 'rgba(0,0,0,0)');
  poleGrad.addColorStop(0.76, 'rgba(0,0,0,0)');
  poleGrad.addColorStop(1, secondary);
  ctx.save();
  ctx.globalAlpha = theme === 'clay' ? 0.3 : 0.45;
  ctx.fillStyle = poleGrad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  switch (body.surfacePattern) {
    case 'sun': {
      for (let i = 0; i < 95; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 8 + rand() * 34;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, i % 2 === 0 ? accent : secondary);
        g.addColorStop(1, 'rgba(255,180,0,0)');
        ctx.save();
        ctx.globalAlpha = theme === 'clay' ? 0.45 : 0.58;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'earth': {
      const continents = [
        { x: 110, y: 92, rx: 46, ry: 34, rot: -0.3 },
        { x: 150, y: 158, rx: 32, ry: 40, rot: 0.2 },
        { x: 265, y: 88, rx: 52, ry: 30, rot: 0.1 },
        { x: 280, y: 148, rx: 38, ry: 36, rot: -0.15 },
        { x: 390, y: 94, rx: 58, ry: 34, rot: 0.25 },
        { x: 422, y: 168, rx: 28, ry: 20, rot: -0.2 },
      ];
      for (const c of continents) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = adjustHexColor(secondary, 0.9, 1.16);
        ctx.beginPath();
        ctx.ellipse(-6, -4, c.rx * 0.65, c.ry * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        bumpCtx.save();
        bumpCtx.translate(c.x, c.y);
        bumpCtx.rotate(c.rot);
        bumpCtx.fillStyle = '#c8c8c8';
        bumpCtx.beginPath();
        bumpCtx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
        bumpCtx.fill();
        bumpCtx.restore();
      }
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, width, 24);
      ctx.fillRect(0, height - 24, width, 24);
      for (let i = 0; i < 20; i++) {
        ctx.save();
        ctx.globalAlpha = theme === 'clay' ? 0.55 : 0.68;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(
          rand() * width,
          34 + rand() * (height - 68),
          20 + rand() * 44,
          5 + rand() * 10,
          (rand() - 0.5) * 0.25,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'banded': {
      const bandCount = theme === 'clay' ? 9 : 12;
      for (let i = 0; i < bandCount; i++) {
        const y = (i / bandCount) * height;
        const h = height / bandCount + 4;
        ctx.save();
        ctx.globalAlpha = theme === 'clay' ? 0.58 : 0.66;
        ctx.fillStyle = i % 3 === 0 ? secondary : i % 3 === 1 ? accent : baseColor;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= width; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / width) * Math.PI * 4 + i * 1.1) * 6);
        }
        ctx.lineTo(width, y + h);
        ctx.lineTo(0, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (body.id === 'jupiter') {
        ctx.save();
        ctx.translate(width * 0.62, height * 0.62);
        ctx.fillStyle = '#d9534f';
        ctx.beginPath();
        ctx.ellipse(0, 0, 36, 20, -0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 12, -0.05, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'cloudy': {
      const swirls = theme === 'clay' ? 18 : 30;
      for (let i = 0; i < swirls; i++) {
        ctx.save();
        ctx.globalAlpha = theme === 'clay' ? 0.35 : 0.45;
        ctx.fillStyle = i % 2 === 0 ? accent : secondary;
        ctx.beginPath();
        ctx.ellipse(
          rand() * width,
          rand() * height,
          40 + rand() * 88,
          8 + rand() * 20,
          (rand() - 0.5) * 0.18,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }
      if (body.id === 'neptune') {
        ctx.save();
        ctx.fillStyle = '#1e3a8a';
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(width * 0.42, height * 0.56, 28, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'cratered': {
      if (body.id === 'mars') {
        ctx.fillStyle = '#f8fafc';
        ctx.globalAlpha = 0.85;
        ctx.fillRect(0, 0, width, 16);
        ctx.fillRect(0, height - 16, width, 16);
        ctx.globalAlpha = 1;
      }
      if (body.id === 'mimas') {
        drawCrater(ctx, bumpCtx, width * 0.45, height * 0.42, 34, secondary, accent, theme);
      }
      const count = body.id === 'callisto' ? 38 : 22;
      for (let i = 0; i < count; i++) {
        drawCrater(
          ctx,
          bumpCtx,
          18 + rand() * (width - 36),
          26 + rand() * (height - 52),
          6 + rand() * 18,
          secondary,
          accent,
          theme
        );
      }
      if (body.id === 'ceres') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.48, 8, 0, Math.PI * 2);
        ctx.arc(width * 0.54, height * 0.5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'volcanic': {
      for (let i = 0; i < 36; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 6 + rand() * 22;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = i % 3 === 0 ? '#dc2626' : i % 3 === 1 ? secondary : accent;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'icy': {
      for (let i = 0; i < 24; i++) {
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = i % 2 === 0 ? accent : secondary;
        ctx.beginPath();
        ctx.arc(rand() * width, rand() * height, 18 + rand() * 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 18; i++) {
        const y0 = rand() * height;
        const y1 = rand() * height;
        ctx.save();
        ctx.strokeStyle = i % 2 === 0 ? secondary : '#ffffff';
        ctx.lineWidth = theme === 'clay' ? 4 : 2.2;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(
          width * 0.33,
          y0 + (rand() - 0.5) * 80,
          width * 0.66,
          y1 + (rand() - 0.5) * 80,
          width,
          y1
        );
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'heart': {
      for (let i = 0; i < 18; i++) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.ellipse(
          rand() * width,
          rand() * height,
          18 + rand() * 34,
          12 + rand() * 24,
          rand() * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(width * 0.5, height * 0.54);
      ctx.scale(2.1, 2.1);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-18, 2, -22, -14, -10, -18);
      ctx.bezierCurveTo(-3, -20, 0, -12, 0, -10);
      ctx.bezierCurveTo(0, -12, 3, -20, 10, -18);
      ctx.bezierCurveTo(22, -14, 18, 2, 0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'smooth': {
      for (let i = 0; i < 10; i++) {
        drawCrater(
          ctx,
          bumpCtx,
          rand() * width,
          rand() * height,
          4 + rand() * 8,
          secondary,
          accent,
          theme
        );
      }
      break;
    }
  }

  if (theme === 'clay') {
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';
      ctx.beginPath();
      ctx.arc(rand() * width, rand() * height, 1.5 + rand() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 42; i++) {
      ctx.save();
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,250,220,0.16)' : 'rgba(30,20,60,0.1)';
      ctx.lineWidth = 4 + rand() * 6;
      ctx.lineCap = 'round';
      const sx = rand() * width;
      const sy = rand() * height;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 22, sy + (rand() - 0.5) * 14, sx + 44, sy);
      ctx.stroke();
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.needsUpdate = true;

  const ringMap = body.ringColor ? generateRingTexture(body, theme) : undefined;
  return { map, bumpMap, ringMap };
}

export function disposePlanetTextures(bundle: PlanetTextureBundle): void {
  bundle.map.dispose();
  bundle.bumpMap.dispose();
  if (bundle.ringMap) {
    bundle.ringMap.dispose();
  }
  if (bundle.cloudMap) {
    bundle.cloudMap.dispose();
  }
}
