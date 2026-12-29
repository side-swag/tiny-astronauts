import type { CelestialBody } from './types';

export const CELESTIAL_BODIES: Record<string, CelestialBody> = {
  // === STAR ===
  sun: {
    id: 'sun',
    name: 'Sun',
    category: 'star',
    color: '#ffb703',
    secondaryColor: '#fb8500',
    accentColor: '#ffe87c',
    visualRadius: 2.55,
    hasAtmosphereGlow: true,
    atmosphereColor: '#ffbe0b',
    greetingLine: 'I am the Sun! I keep everyone warm and bright!',
    funFact: 'I am a giant glowing star!',
    boopReaction: 'glow',
    surfacePattern: 'sun',
    axialTilt: 0.08,
    badgeEmoji: '☀️',
  },

  // === PLANETS (8) ===
  mercury: {
    id: 'mercury',
    name: 'Mercury',
    category: 'planet',
    color: '#b8b2a6',
    secondaryColor: '#8d867a',
    accentColor: '#d9d3c7',
    visualRadius: 1.45,
    greetingLine: 'I am Mercury! I zoom super fast around the Sun!',
    funFact: 'I am the smallest speedy planet!',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    axialTilt: 0.04,
    badgeEmoji: '🪨',
  },
  venus: {
    id: 'venus',
    name: 'Venus',
    category: 'planet',
    color: '#f4c47f',
    secondaryColor: '#d9934c',
    accentColor: '#ffe3b3',
    visualRadius: 1.85,
    hasAtmosphereGlow: true,
    atmosphereColor: '#ffd166',
    greetingLine: 'I am Venus! I wear thick golden sparkly clouds!',
    funFact: 'I am the hottest, brightest planet!',
    boopReaction: 'shimmer',
    surfacePattern: 'cloudy',
    axialTilt: 0.05,
    badgeEmoji: '✨',
  },
  earth: {
    id: 'earth',
    name: 'Earth',
    category: 'planet',
    color: '#3a86ff',
    secondaryColor: '#52b788',
    accentColor: '#f8fafc',
    visualRadius: 2.0,
    hasAtmosphereGlow: true,
    atmosphereColor: '#60a5fa',
    greetingLine: 'I am Earth! I am your cozy blue and green home!',
    funFact: 'Ocean waves, trees, and you live here!',
    boopReaction: 'wobble',
    moons: ['moon'],
    surfacePattern: 'earth',
    axialTilt: 0.41,
    badgeEmoji: '🌍',
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    category: 'planet',
    color: '#e06d53',
    secondaryColor: '#b34730',
    accentColor: '#f6bd60',
    visualRadius: 1.72,
    hasAtmosphereGlow: true,
    atmosphereColor: '#f28482',
    greetingLine: 'I am Mars! Look at my dusty red hills!',
    funFact: 'Friendly robots roll on my red sand!',
    boopReaction: 'wobble',
    moons: ['phobos', 'deimos'],
    surfacePattern: 'cratered',
    axialTilt: 0.43,
    badgeEmoji: '🔴',
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    category: 'planet',
    color: '#e0a96d',
    secondaryColor: '#b56542',
    accentColor: '#f7e1c1',
    visualRadius: 2.65,
    hasAtmosphereGlow: true,
    atmosphereColor: '#f4c095',
    greetingLine: 'I am Jupiter! I am the biggest bouncy gas giant!',
    funFact: 'I have a giant swirling red spot!',
    boopReaction: 'swirl',
    moons: ['io', 'europa', 'ganymede', 'callisto'],
    surfacePattern: 'banded',
    axialTilt: 0.06,
    badgeEmoji: '🌀',
  },
  saturn: {
    id: 'saturn',
    name: 'Saturn',
    category: 'planet',
    color: '#ebd08d',
    secondaryColor: '#c9a25e',
    accentColor: '#fff2cc',
    ringColor: '#f2d9a0',
    ringSecondaryColor: '#d4a373',
    visualRadius: 2.15,
    hasAtmosphereGlow: true,
    atmosphereColor: '#fde68a',
    greetingLine: 'I am Saturn! Look at my giant sparkly rings!',
    funFact: 'My pretty rings are ice and rocks!',
    boopReaction: 'shimmer',
    moons: ['titan', 'enceladus', 'mimas'],
    surfacePattern: 'banded',
    axialTilt: 0.46,
    badgeEmoji: '🪐',
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    category: 'planet',
    color: '#76dce3',
    secondaryColor: '#4cb8c4',
    accentColor: '#caf0f8',
    ringColor: '#b2f0f5',
    ringSecondaryColor: '#76dce3',
    visualRadius: 2.05,
    hasAtmosphereGlow: true,
    atmosphereColor: '#67e8f9',
    greetingLine: 'I am Uranus! I like to roll sideways through space!',
    funFact: 'I tip on my side and spin!',
    boopReaction: 'swirl',
    moons: ['miranda', 'titania'],
    surfacePattern: 'cloudy',
    axialTilt: 1.48,
    badgeEmoji: '🩵',
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    category: 'planet',
    color: '#4361ee',
    secondaryColor: '#2a3eb1',
    accentColor: '#90e0ef',
    visualRadius: 2.05,
    hasAtmosphereGlow: true,
    atmosphereColor: '#38bdf8',
    greetingLine: 'I am Neptune! Whoosh go my chilly blue winds!',
    funFact: 'Super fast winds zoom around me!',
    boopReaction: 'swirl',
    moons: ['triton', 'proteus'],
    surfacePattern: 'cloudy',
    axialTilt: 0.49,
    badgeEmoji: '💨',
  },

  // === DWARF PLANETS (4) ===
  pluto: {
    id: 'pluto',
    name: 'Pluto',
    category: 'dwarf',
    color: '#d8b4a0',
    secondaryColor: '#8d6b5e',
    accentColor: '#f7ede2',
    visualRadius: 1.48,
    hasAtmosphereGlow: true,
    atmosphereColor: '#c4b5fd',
    greetingLine: 'I am Pluto! I have a snowy heart right on my tummy!',
    funFact: 'My icy plain looks like a heart!',
    boopReaction: 'glow',
    moons: ['charon'],
    surfacePattern: 'heart',
    axialTilt: 0.3,
    badgeEmoji: '🤍',
  },
  ceres: {
    id: 'ceres',
    name: 'Ceres',
    category: 'dwarf',
    color: '#a3a8b8',
    secondaryColor: '#6c7282',
    accentColor: '#edf2f7',
    visualRadius: 1.38,
    greetingLine: 'I am Ceres! I hide inside the rocky asteroid belt!',
    funFact: 'I am tiny with shiny bright spots!',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    axialTilt: 0.07,
    badgeEmoji: '⭐',
  },
  eris: {
    id: 'eris',
    name: 'Eris',
    category: 'dwarf',
    color: '#dce4f5',
    secondaryColor: '#9aa8c7',
    accentColor: '#ffffff',
    visualRadius: 1.42,
    hasAtmosphereGlow: true,
    atmosphereColor: '#bae6fd',
    greetingLine: 'I am Eris! I live way out in the sparkly cold!',
    funFact: 'I am covered in bright shiny frost!',
    boopReaction: 'shimmer',
    surfacePattern: 'icy',
    axialTilt: 0.25,
    badgeEmoji: '❄️',
  },
  haumea: {
    id: 'haumea',
    name: 'Haumea',
    category: 'dwarf',
    color: '#e6e8f0',
    secondaryColor: '#b7bdd1',
    accentColor: '#ffccd5',
    ringColor: '#dbeafe',
    ringSecondaryColor: '#93c5fd',
    visualRadius: 1.4,
    greetingLine: 'I am Haumea! I am shaped like a spinning egg!',
    funFact: 'I spin so fast I stretch oval!',
    boopReaction: 'swirl',
    surfacePattern: 'icy',
    axialTilt: 0.45,
    stretch: [1.32, 0.88, 0.96],
    badgeEmoji: '🥚',
  },

  // === MOONS ===
  moon: {
    id: 'moon',
    name: 'Moon',
    category: 'moon',
    parentId: 'earth',
    color: '#dcdce2',
    secondaryColor: '#9e9eae',
    accentColor: '#f8fafc',
    visualRadius: 1.45,
    greetingLine: 'I am the Moon! I smile down at Earth every night!',
    funFact: 'Astronauts hopped right across my craters!',
    boopReaction: 'glow',
    surfacePattern: 'cratered',
    badgeEmoji: '🌙',
  },
  phobos: {
    id: 'phobos',
    name: 'Phobos',
    category: 'moon',
    parentId: 'mars',
    color: '#b09383',
    secondaryColor: '#7a6357',
    accentColor: '#d9c2b6',
    visualRadius: 1.25,
    greetingLine: 'I am Phobos! I am a bumpy little potato moon!',
    funFact: 'I zoom around Mars three times daily!',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    stretch: [1.18, 0.92, 0.95],
    badgeEmoji: '🥔',
  },
  deimos: {
    id: 'deimos',
    name: 'Deimos',
    category: 'moon',
    parentId: 'mars',
    color: '#c4ab99',
    secondaryColor: '#8a7364',
    accentColor: '#e6d5c8',
    visualRadius: 1.2,
    greetingLine: 'I am Deimos! I am Mars’s tiniest shy little moon!',
    funFact: 'I am small, smooth, and super cute!',
    boopReaction: 'wobble',
    surfacePattern: 'smooth',
    stretch: [1.12, 0.9, 0.96],
    badgeEmoji: '🪨',
  },
  io: {
    id: 'io',
    name: 'Io',
    category: 'moon',
    parentId: 'jupiter',
    color: '#f9dc5c',
    secondaryColor: '#d97706',
    accentColor: '#fff5b8',
    visualRadius: 1.4,
    greetingLine: 'I am Io! I look like a cheesy volcano pizza!',
    funFact: 'I have lots of bubbly yellow volcanoes!',
    boopReaction: 'glow',
    surfacePattern: 'volcanic',
    badgeEmoji: '🌋',
  },
  europa: {
    id: 'europa',
    name: 'Europa',
    category: 'moon',
    parentId: 'jupiter',
    color: '#e6eef8',
    secondaryColor: '#a67b5b',
    accentColor: '#ffffff',
    visualRadius: 1.38,
    hasAtmosphereGlow: true,
    atmosphereColor: '#bae6fd',
    greetingLine: 'I am Europa! A splashy ocean hides under my ice!',
    funFact: 'Criss-cross lines paint my icy shell!',
    boopReaction: 'shimmer',
    surfacePattern: 'icy',
    badgeEmoji: '🧊',
  },
  ganymede: {
    id: 'ganymede',
    name: 'Ganymede',
    category: 'moon',
    parentId: 'jupiter',
    color: '#b8a898',
    secondaryColor: '#7a6c60',
    accentColor: '#e5ddd5',
    visualRadius: 1.58,
    greetingLine: 'I am Ganymede! I am the biggest moon of all!',
    funFact: 'I am even bigger than planet Mercury!',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    badgeEmoji: '🌟',
  },
  callisto: {
    id: 'callisto',
    name: 'Callisto',
    category: 'moon',
    parentId: 'jupiter',
    color: '#7f7572',
    secondaryColor: '#4e4644',
    accentColor: '#cbd5e1',
    visualRadius: 1.5,
    greetingLine: 'I am Callisto! My freckles sparkle like tiny stars!',
    funFact: 'I have the most craters in space!',
    boopReaction: 'shimmer',
    surfacePattern: 'cratered',
    badgeEmoji: '✨',
  },
  titan: {
    id: 'titan',
    name: 'Titan',
    category: 'moon',
    parentId: 'saturn',
    color: '#f2a65a',
    secondaryColor: '#c97a32',
    accentColor: '#ffe0b5',
    visualRadius: 1.55,
    hasAtmosphereGlow: true,
    atmosphereColor: '#fdba74',
    greetingLine: 'I am Titan! I hide inside fuzzy orange clouds!',
    funFact: 'Rainy puddles splash under my golden haze!',
    boopReaction: 'swirl',
    surfacePattern: 'cloudy',
    badgeEmoji: '🟠',
  },
  enceladus: {
    id: 'enceladus',
    name: 'Enceladus',
    category: 'moon',
    parentId: 'saturn',
    color: '#edf6ff',
    secondaryColor: '#99d6ff',
    accentColor: '#ffffff',
    visualRadius: 1.32,
    hasAtmosphereGlow: true,
    atmosphereColor: '#bae6fd',
    greetingLine: 'I am Enceladus! I sneeze sparkly ice snow into space!',
    funFact: 'I spray giant fountains of snowy ice!',
    boopReaction: 'shimmer',
    surfacePattern: 'icy',
    badgeEmoji: '❄️',
  },
  mimas: {
    id: 'mimas',
    name: 'Mimas',
    category: 'moon',
    parentId: 'saturn',
    color: '#cfd4dc',
    secondaryColor: '#8c94a3',
    accentColor: '#f1f5f9',
    visualRadius: 1.26,
    greetingLine: 'I am Mimas! I have one giant round smile crater!',
    funFact: 'One huge crater makes me look funny!',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    badgeEmoji: '⚪',
  },
  miranda: {
    id: 'miranda',
    name: 'Miranda',
    category: 'moon',
    parentId: 'uranus',
    color: '#c8d6df',
    secondaryColor: '#7c8f9c',
    accentColor: '#f0f9ff',
    visualRadius: 1.3,
    greetingLine: 'I am Miranda! I look like a fun bumpy puzzle!',
    funFact: 'I have giant curvy cliffs and canyons!',
    boopReaction: 'wobble',
    surfacePattern: 'icy',
    badgeEmoji: '🧩',
  },
  titania: {
    id: 'titania',
    name: 'Titania',
    category: 'moon',
    parentId: 'uranus',
    color: '#d4c8c1',
    secondaryColor: '#94837a',
    accentColor: '#f5ebe0',
    visualRadius: 1.44,
    greetingLine: 'I am Titania! I am Uranus’s biggest icy friend!',
    funFact: 'Deep snowy valleys wrap all around me!',
    boopReaction: 'shimmer',
    surfacePattern: 'cratered',
    badgeEmoji: '💠',
  },
  triton: {
    id: 'triton',
    name: 'Triton',
    category: 'moon',
    parentId: 'neptune',
    color: '#e5d4df',
    secondaryColor: '#9c8396',
    accentColor: '#fef2f8',
    visualRadius: 1.48,
    hasAtmosphereGlow: true,
    atmosphereColor: '#e9d5ff',
    greetingLine: 'I am Triton! I orbit backwards because I am silly!',
    funFact: 'My pink ice looks like melon skin!',
    boopReaction: 'swirl',
    surfacePattern: 'icy',
    badgeEmoji: '🍉',
  },
  proteus: {
    id: 'proteus',
    name: 'Proteus',
    category: 'moon',
    parentId: 'neptune',
    color: '#8f96a6',
    secondaryColor: '#565c6b',
    accentColor: '#c4cad6',
    visualRadius: 1.24,
    greetingLine: 'I am Proteus! I am bumpy, dark, and super cozy!',
    funFact: 'I am shaped almost like a pillow!',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    stretch: [1.14, 0.94, 1.02],
    badgeEmoji: '🌑',
  },
};

export const MAIN_TOUR_IDS: string[] = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
];

export const DWARF_PLANET_IDS: string[] = ['pluto', 'ceres', 'eris', 'haumea'];

export const ALL_PASSPORT_IDS: string[] = [
  ...MAIN_TOUR_IDS,
  ...DWARF_PLANET_IDS,
  'moon',
  'phobos',
  'deimos',
  'io',
  'europa',
  'ganymede',
  'callisto',
  'titan',
  'enceladus',
  'mimas',
  'miranda',
  'titania',
  'triton',
  'proteus',
];

export function getBodyById(id: string): CelestialBody {
  return CELESTIAL_BODIES[id] ?? CELESTIAL_BODIES.earth;
}

export function getMoonsOfBody(id: string): CelestialBody[] {
  const body = CELESTIAL_BODIES[id];
  if (!body?.moons) return [];
  return body.moons
    .map((moonId) => CELESTIAL_BODIES[moonId])
    .filter((b): b is CelestialBody => Boolean(b));
}

export function getNextTourBodyId(currentId: string): string {
  const body = CELESTIAL_BODIES[currentId];
  // If on a moon, jump to the next planet after its parent
  const anchorId =
    body?.category === 'moon' && body.parentId ? body.parentId : currentId;

  const mainIdx = MAIN_TOUR_IDS.indexOf(anchorId);
  if (mainIdx !== -1) {
    return MAIN_TOUR_IDS[(mainIdx + 1) % MAIN_TOUR_IDS.length];
  }

  const dwarfIdx = DWARF_PLANET_IDS.indexOf(anchorId);
  if (dwarfIdx !== -1) {
    return DWARF_PLANET_IDS[(dwarfIdx + 1) % DWARF_PLANET_IDS.length];
  }

  return 'earth';
}

export interface TravelPlan {
  durationMs: number;
  isLongTrip: boolean;
  label: string;
}

/**
 * Computes kid-friendly travel time:
 * - Short hop (same planet/moon family or neighboring planets): 4 seconds
 * - Bigger jump (across the solar system or dwarf planet belt): 6 seconds (4s + 2s)
 */
export function getTravelDurationMs(fromId: string, toId: string): TravelPlan {
  const from = CELESTIAL_BODIES[fromId];
  const to = CELESTIAL_BODIES[toId];

  // Moon <-> its own parent planet (or sibling moons) is always a quick 4s hop
  if (from && to) {
    if (
      from.parentId === to.id ||
      to.parentId === from.id ||
      (from.parentId && from.parentId === to.parentId)
    ) {
      return { durationMs: 4000, isLongTrip: false, label: 'Short Hop' };
    }
  }

  const fromAnchor =
    from?.category === 'moon' && from.parentId ? from.parentId : fromId;
  const toAnchor =
    to?.category === 'moon' && to.parentId ? to.parentId : toId;

  const fromMainIdx = MAIN_TOUR_IDS.indexOf(fromAnchor);
  const toMainIdx = MAIN_TOUR_IDS.indexOf(toAnchor);

  if (fromMainIdx !== -1 && toMainIdx !== -1) {
    const distance = Math.abs(toMainIdx - fromMainIdx);
    if (distance >= 3) {
      return { durationMs: 6000, isLongTrip: true, label: 'Big Trip!' };
    }
    return { durationMs: 4000, isLongTrip: false, label: 'Short Hop' };
  }

  // Visiting or leaving the far dwarf planet belt is a bigger adventure (unless hopping Pluto <-> Charon)
  if (from?.category === 'dwarf' || to?.category === 'dwarf') {
    return { durationMs: 6000, isLongTrip: true, label: 'Big Trip!' };
  }

  return { durationMs: 4000, isLongTrip: false, label: 'Short Hop' };
}
