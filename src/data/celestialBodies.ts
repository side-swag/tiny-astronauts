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
    funFact:
      'I am a giant glowing star made of super hot light! Every single planet dances around me in a big circle, and my warm sunshine helps flowers, trees, and animals grow on Earth.',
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
    funFact:
      'I am the smallest, speediest planet in our solar system! Because I live so close to the Sun, my sunny side gets super toasty while my shady side stays chilly and dark.',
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
    funFact:
      'I am the hottest and brightest planet in the whole sky! Thick golden clouds wrap around me like a cozy blanket, trapping warm sunshine all day and all night.',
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
    funFact:
      'I am the only planet we know where ocean waves splash, birds sing, and kids giggle and play! My fluffy white clouds and air keep every living creature safe and cozy.',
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
    funFact:
      'Friendly robot rovers roll right across my dusty red sand taking pictures! I also have the tallest volcano mountain in our entire solar system, way taller than any mountain on Earth.',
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
    funFact:
      'I am so gigantic that every other planet could fit right inside me! My giant red spot is actually a huge swirling wind storm that has been spinning for hundreds of years.',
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
    funFact:
      'My sparkling rings are made of billions of icy snowballs and shiny space rocks! Even though my rings stretch out super wide, I am so light and fluffy I could almost float in a giant bathtub.',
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
    funFact:
      'I am a chilly blue-green ice giant who loves to roll sideways like a giant bowling ball! I even have delicate tilted rings that spin up and down around my belly.',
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
    funFact:
      'Whoosh! I have the fastest, windiest storms in the entire solar system! I live way out in the deep blue dark, so it takes me a super long time to go all the way around the Sun once.',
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
    funFact:
      'I am a cozy little icy world way past Neptune with a giant bright snowy heart painted right on my belly! I have tall mountains made of frozen ice and a best friend moon named Charon.',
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
    funFact:
      'I am the biggest round friend living right inside the rocky asteroid belt between Mars and Jupiter! Look closely and you can spot shiny white salt dots twinkling inside my craters.',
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
    funFact:
      'I live so far from the Sun that bright shiny frost covers me from head to toe like sugar on a cookie! I sparkle brightly out in the chilly edge of our solar system.',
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
    funFact:
      'I twirl around so super duper fast that I stretched into a smooth spinning egg shape! Even though I am tiny, I wear a delicate frosty ring all around my middle.',
    boopReaction: 'swirl',
    surfacePattern: 'icy',
    axialTilt: 0.45,
    stretch: [1.32, 0.88, 0.96],
    badgeEmoji: '🥚',
  },

  // === MOONS (14) ===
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
    funFact:
      'Real astronauts blasted off in rockets and bounced playfully right across my dusty grey craters! Because my pull is gentle, jumping on me feels like bouncing on a giant trampoline.',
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
    funFact:
      'I am bumpy and lumpy like a space potato and I zoom around Mars super close! I fly so fast that I rise and set three whole times in a single Martian day.',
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
    funFact:
      'I am a tiny, smooth little moon covered in soft dusty craters! I drift farther away from Mars than my bumpy buddy Phobos, shining like a bright little star in the Martian sky.',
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
    funFact:
      'I look just like a giant cheesy pizza with bright yellow, orange, and red spots! Hundreds of bubbly volcanoes puff warm lava fountains right up into my space sky.',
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
    funFact:
      'Reddish criss-cross lines draw cool patterns across my shiny icy shell! Scientists think a huge, deep, splashy ocean of salty water hides safely right underneath my frozen crust.',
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
    funFact:
      'I am the biggest moon in the whole solar system — even bigger than planet Mercury! I have smooth swirling grooves, bumpy craters, and even my very own invisible magnetic shield.',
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
    funFact:
      'I have more sparkling crater freckles than almost anywhere else in space! Every time a tiny space rock bumped me long ago, it splashed bright shiny ice right onto my surface.',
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
    funFact:
      'I am wrapped in thick fuzzy orange clouds, just like a giant peach! Underneath my golden haze, chilly rain falls slowly into shimmering lakes and gentle splashy rivers.',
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
    funFact:
      'Achoo! I shoot giant sparkly fountains of icy snow straight out into space! That falling space snow helps keep Saturn’s pretty outer ring bright and shiny.',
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
    funFact:
      'I am a tiny icy ball with one gigantic round crater that makes me look super funny! Even though I am mostly made of frozen water ice, I circle Saturn happily every single day.',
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
    funFact:
      'I look like someone pieced together a giant icy puzzle with curvy canyons and super tall cliffs! If you jumped off my tallest cliff, you would float gently down like a feather.',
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
    funFact:
      'I am the biggest moon orbiting sideways Uranus! Deep snowy valleys and winding ice canyons wrap all around me alongside lots of cozy little round craters.',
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
    funFact:
      'My bumpy pinkish ice looks just like the skin of a sweet cantaloupe melon! I am extra silly because I zoom backwards around Neptune compared to almost every other big moon.',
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
    funFact:
      'I am shaped almost like a chunky square space pillow instead of a smooth ball! Because I am dark and dusty, I love playing hide-and-seek near chilly blue Neptune.',
    boopReaction: 'wobble',
    surfacePattern: 'cratered',
    stretch: [1.14, 0.94, 1.02],
    badgeEmoji: '🌑',
  },

  // === GALAXIES (2) ===
  milky_way: {
    id: 'milky_way',
    name: 'Milky Way',
    category: 'galaxy',
    color: '#60a5fa',
    secondaryColor: '#a78bfa',
    accentColor: '#fde68a',
    visualRadius: 2.3,
    hasAtmosphereGlow: true,
    atmosphereColor: '#93c5fd',
    greetingLine: 'Welcome to the Milky Way! This gigantic swirling galaxy is our home!',
    funFact:
      'The Milky Way is a gigantic spinning pinwheel made of hundreds of billions of twinkling stars! Our Sun, Earth, and every single planet in our solar system live snugly inside one of its glowing spiral arms.',
    boopReaction: 'swirl',
    surfacePattern: 'cloudy',
    axialTilt: 0.42,
    badgeEmoji: '🌌',
  },
  andromeda: {
    id: 'andromeda',
    name: 'Andromeda',
    category: 'galaxy',
    color: '#c084fc',
    secondaryColor: '#fb7185',
    accentColor: '#fed7aa',
    visualRadius: 2.3,
    hasAtmosphereGlow: true,
    atmosphereColor: '#e879f9',
    greetingLine: 'Welcome to Andromeda! The biggest sparkling neighbor galaxy next door!',
    funFact:
      'Andromeda is our giant next-door neighbor galaxy with around a trillion shimmering stars! Even though it looks like a tiny soft puff in the night sky, it is wider than the Milky Way and slowly dancing our way.',
    boopReaction: 'shimmer',
    surfacePattern: 'cloudy',
    axialTilt: -0.5,
    badgeEmoji: '🌠',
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

export const GALAXY_IDS: string[] = ['milky_way', 'andromeda'];

export const ALL_PASSPORT_IDS: string[] = [
  ...MAIN_TOUR_IDS,
  ...DWARF_PLANET_IDS,
  ...GALAXY_IDS,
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

  const galIdx = GALAXY_IDS.indexOf(anchorId);
  if (galIdx !== -1) {
    return GALAXY_IDS[(galIdx + 1) % GALAXY_IDS.length];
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
 * - Bigger jump (across the solar system, dwarf planets, or galaxies): 6 seconds (4s + 2s)
 */
export function getTravelDurationMs(fromId: string, toId: string): TravelPlan {
  const from = CELESTIAL_BODIES[fromId];
  const to = CELESTIAL_BODIES[toId];

  if (from && to) {
    if (
      from.parentId === to.id ||
      to.parentId === from.id ||
      (from.parentId && from.parentId === to.parentId)
    ) {
      return { durationMs: 4000, isLongTrip: false, label: 'Short Hop' };
    }
  }

  if (from?.category === 'galaxy' || to?.category === 'galaxy') {
    return { durationMs: 6000, isLongTrip: true, label: 'Mega Trip!' };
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

  if (from?.category === 'dwarf' || to?.category === 'dwarf') {
    return { durationMs: 6000, isLongTrip: true, label: 'Big Trip!' };
  }

  return { durationMs: 4000, isLongTrip: false, label: 'Short Hop' };
}
