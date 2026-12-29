export interface AvatarConfig {
  skinTone: string;
  hairColor: string;
  hairStyle: 'curly' | 'tuft' | 'bob' | 'puffs' | 'none';
  suitColor: string;
  visorStyle: 'clear' | 'sky' | 'gold' | 'sparkle';
  chestBadge: 'star' | 'heart' | 'rocket' | 'planet';
}

export const DEFAULT_AVATAR: AvatarConfig = {
  skinTone: '#f2c19c',
  hairColor: '#4a2c1d',
  hairStyle: 'tuft',
  suitColor: '#38bdf8',
  visorStyle: 'clear',
  chestBadge: 'star',
};

export const SKIN_TONES = [
  '#fde0c7',
  '#f2c19c',
  '#d99b6c',
  '#b5754a',
  '#8c5230',
  '#5e3622',
] as const;

export const HAIR_COLORS = [
  '#231f20',
  '#4a2c1d',
  '#8c4a27',
  '#d49a47',
  '#c2410c',
  '#7c3aed',
] as const;

export const HAIR_STYLES: { id: AvatarConfig['hairStyle']; label: string }[] = [
  { id: 'tuft', label: 'Swirl' },
  { id: 'curly', label: 'Curls' },
  { id: 'bob', label: 'Bob' },
  { id: 'puffs', label: 'Puffs' },
  { id: 'none', label: 'Cozy' },
];

export const SUIT_COLORS = [
  '#38bdf8', // Sky blue
  '#f472b6', // Berry pink
  '#a78bfa', // Lavender
  '#34d399', // Mint
  '#fbbf24', // Sunny gold
  '#fb7185', // Coral
] as const;

export const VISOR_STYLES: { id: AvatarConfig['visorStyle']; label: string; color: string }[] = [
  { id: 'clear', label: 'Clear', color: 'rgba(186, 230, 253, 0.25)' },
  { id: 'sky', label: 'Blue', color: 'rgba(56, 189, 248, 0.42)' },
  { id: 'gold', label: 'Gold', color: 'rgba(251, 191, 36, 0.42)' },
  { id: 'sparkle', label: 'Magic', color: 'rgba(196, 181, 253, 0.44)' },
];

export const CHEST_BADGES: { id: AvatarConfig['chestBadge']; emoji: string }[] = [
  { id: 'star', emoji: '⭐' },
  { id: 'heart', emoji: '💖' },
  { id: 'rocket', emoji: '🚀' },
  { id: 'planet', emoji: '🪐' },
];
