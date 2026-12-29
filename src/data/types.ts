export type BodyCategory =
  | 'star'
  | 'planet'
  | 'dwarf'
  | 'moon'
  | 'galaxy'
  | 'earth_location';

export type VisualTheme = 'clay' | 'storybook' | 'nasa';

export type AgeGroup = '1-2' | '3' | '4' | '5';

export type AppPhase = 'onboarding' | 'map' | 'travel' | 'orbit';

export type BoopReaction = 'wobble' | 'shimmer' | 'swirl' | 'glow';

export type SurfacePattern =
  | 'sun'
  | 'cratered'
  | 'cloudy'
  | 'earth'
  | 'banded'
  | 'icy'
  | 'volcanic'
  | 'smooth'
  | 'heart';

export interface CelestialBody {
  id: string;
  name: string;
  category: BodyCategory;
  parentId?: string;
  color: string;
  secondaryColor?: string;
  accentColor?: string;
  ringColor?: string;
  ringSecondaryColor?: string;
  visualRadius: number;
  hasAtmosphereGlow?: boolean;
  atmosphereColor?: string;
  greetingLine: string;
  funFact: string;
  boopReaction: BoopReaction;
  moons?: string[];
  surfacePattern: SurfacePattern;
  axialTilt?: number;
  /** Egg-like stretch factor for dwarf planet Haumea */
  stretch?: [number, number, number];
  /** Short friendly label icon hint */
  badgeEmoji: string;
}

export interface ThemeConfig {
  id: VisualTheme;
  label: string;
  shortLabel: string;
  emoji: string;
  metaThemeColor: string;
  backdropGradient: string;
  canvasBg: string;
  ambientLightIntensity: number;
  ambientLightColor: string;
  keyLightIntensity: number;
  keyLightColor: string;
  rimLightIntensity: number;
  rimLightColor: string;
  enableRimGlow: boolean;
  rimGlowOpacity: number;
  planetRoughness: number;
  planetMetalness: number;
  planetBumpScale: number;
  textureSaturation: number;
  textureBrightness: number;
  textureContrast: number;
  starColors: string[];
  ui: {
    panelBg: string;
    panelBorder: string;
    panelShadow: string;
    chipBg: string;
    chipActiveBg: string;
    chipActiveText: string;
    chipText: string;
    primaryBtn: string;
    secondaryBtn: string;
    accentRing: string;
    accentText: string;
    headingTracking: string;
    cardRadius: string;
    pillGlow: string;
    fontWeightHeading: string;
    mapOrbitStroke: string;
    mapNebulaA: string;
    mapNebulaB: string;
    drawerBg: string;
    badgeUnlockedBg: string;
  };
  spaceship: {
    hull: string;
    trim: string;
    windowGlow: string;
    flame: string;
    roughness: number;
    metalness: number;
  };
}
