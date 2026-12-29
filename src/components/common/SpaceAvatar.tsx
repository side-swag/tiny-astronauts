import { useId } from 'react';
import { VISOR_STYLES, type AvatarConfig } from '../../data/avatar';

interface SpaceAvatarProps {
  avatar: AvatarConfig;
  size?: number;
  headOnly?: boolean;
  className?: string;
}

export function SpaceAvatar({
  avatar,
  size = 64,
  headOnly = false,
  className = '',
}: SpaceAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const visorTint =
    VISOR_STYLES.find((v) => v.id === avatar.visorStyle)?.color ??
    'rgba(186,230,253,0.25)';

  if (headOnly) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`av-visor-${uid}`} cx="36%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="100%" stopColor={visorTint} stopOpacity="1" />
          </radialGradient>
        </defs>
        {/* Helmet outer shell */}
        <circle
          cx="40"
          cy="40"
          r="35"
          fill="#f8fafc"
          stroke={avatar.suitColor}
          strokeWidth="5"
        />
        {/* Side ear pods */}
        <rect x="2" y="33" width="8" height="14" rx="4" fill={avatar.suitColor} />
        <rect x="70" y="33" width="8" height="14" rx="4" fill={avatar.suitColor} />
        {/* Inner face window */}
        <circle cx="40" cy="41" r="24" fill="#1e293b" />
        {/* Face */}
        <circle cx="40" cy="43" r="18.5" fill={avatar.skinTone} />
        {/* Cute Hair */}
        {avatar.hairStyle === 'tuft' && (
          <path
            d="M27 33 C28 22, 48 20, 53 32 C46 27, 36 28, 27 33 Z"
            fill={avatar.hairColor}
          />
        )}
        {avatar.hairStyle === 'curly' && (
          <g fill={avatar.hairColor}>
            <circle cx="29" cy="31" r="6" />
            <circle cx="36" cy="27" r="6.5" />
            <circle cx="45" cy="27" r="6.5" />
            <circle cx="51" cy="31" r="6" />
          </g>
        )}
        {avatar.hairStyle === 'bob' && (
          <path
            d="M22 44 C20 26, 60 26, 58 44 L54 41 C54 31, 26 31, 26 41 Z"
            fill={avatar.hairColor}
          />
        )}
        {avatar.hairStyle === 'puffs' && (
          <g fill={avatar.hairColor}>
            <circle cx="25" cy="29" r="7" />
            <circle cx="55" cy="29" r="7" />
            <path d="M27 33 C30 24, 50 24, 53 33 Z" />
          </g>
        )}
        {/* Rosy cheeks */}
        <circle cx="30" cy="47" r="3" fill="#f472b6" opacity="0.45" />
        <circle cx="50" cy="47" r="3" fill="#f472b6" opacity="0.45" />
        {/* Happy eyes */}
        <circle cx="33.5" cy="42.5" r="2.7" fill="#1e293b" />
        <circle cx="46.5" cy="42.5" r="2.7" fill="#1e293b" />
        <circle cx="34.5" cy="41.5" r="1" fill="#ffffff" />
        <circle cx="47.5" cy="41.5" r="1" fill="#ffffff" />
        {/* Sweet smile */}
        <path
          d="M35 49 Q40 53.5 45 49"
          fill="none"
          stroke="#1e293b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Tinted Visor Glass */}
        <circle cx="40" cy="41" r="24" fill={`url(#av-visor-${uid})`} />
        <path
          d="M25 32 Q32 24 44 26"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.65"
        />
        {avatar.visorStyle === 'sparkle' && (
          <path
            d="M52 29 L53.5 32.5 L57 34 L53.5 35.5 L52 39 L50.5 35.5 L47 34 L50.5 32.5 Z"
            fill="#fef08a"
          />
        )}
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 128"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`full-visor-${uid}`} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor={visorTint} stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* Cute antenna on top of helmet */}
      <line x1="60" y1="16" x2="60" y2="7" stroke={avatar.suitColor} strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="6" r="5" fill="#fde047" />

      {/* Arms */}
      <rect x="16" y="76" width="22" height="32" rx="11" fill="#f8fafc" stroke={avatar.suitColor} strokeWidth="3.5" transform="rotate(14 27 92)" />
      <rect x="82" y="76" width="22" height="32" rx="11" fill="#f8fafc" stroke={avatar.suitColor} strokeWidth="3.5" transform="rotate(-14 93 92)" />
      {/* Mittens */}
      <circle cx="24" cy="106" r="8" fill={avatar.suitColor} />
      <circle cx="96" cy="106" r="8" fill={avatar.suitColor} />

      {/* Cozy torso */}
      <rect x="31" y="74" width="58" height="44" rx="22" fill="#f8fafc" stroke={avatar.suitColor} strokeWidth="4" />
      {/* Collar ring */}
      <rect x="36" y="72" width="48" height="10" rx="5" fill={avatar.suitColor} />
      {/* Belt */}
      <rect x="32" y="102" width="56" height="8" rx="4" fill={avatar.suitColor} opacity="0.9" />

      {/* Chest Badge */}
      <g transform="translate(60 92)">
        <circle r="10.5" fill="rgba(15,23,42,0.12)" />
        {avatar.chestBadge === 'star' && (
          <path
            d="M0 -7 L2 -2 L7.5 -2 L3 1.5 L4.5 7 L0 3.8 L-4.5 7 L-3 1.5 L-7.5 -2 L-2 -2 Z"
            fill="#fbbf24"
          />
        )}
        {avatar.chestBadge === 'heart' && (
          <path
            d="M0 6 C0 6 -7 1.5 -7 -2.5 C-7 -5 -4.5 -6.5 -2.5 -5 L0 -2.8 L2.5 -5 C4.5 -6.5 7 -5 7 -2.5 C7 1.5 0 6 0 6 Z"
            fill="#f43f5e"
          />
        )}
        {avatar.chestBadge === 'rocket' && (
          <g>
            <path d="M0 -7 Q4 -2 3 5 L-3 5 Q-4 -2 0 -7 Z" fill={avatar.suitColor} />
            <circle cx="0" cy="0" r="1.8" fill="#fef08a" />
          </g>
        )}
        {avatar.chestBadge === 'planet' && (
          <g>
            <ellipse cx="0" cy="0.5" rx="8" ry="2.8" fill="none" stroke="#fbbf24" strokeWidth="1.8" transform="rotate(-18)" />
            <circle cx="0" cy="0" r="4.5" fill={avatar.suitColor} />
          </g>
        )}
      </g>

      {/* Helmet Shell */}
      <rect x="14" y="39" width="10" height="16" rx="5" fill={avatar.suitColor} />
      <rect x="96" y="39" width="10" height="16" rx="5" fill={avatar.suitColor} />
      <circle cx="60" cy="46" r="32" fill="#f8fafc" stroke={avatar.suitColor} strokeWidth="5" />
      <circle cx="60" cy="47" r="23" fill="#1e293b" />
      <circle cx="60" cy="49" r="18" fill={avatar.skinTone} />

      {/* Hair */}
      {avatar.hairStyle === 'tuft' && (
        <path
          d="M47 39 C48 28, 68 26, 73 38 C66 33, 56 34, 47 39 Z"
          fill={avatar.hairColor}
        />
      )}
      {avatar.hairStyle === 'curly' && (
        <g fill={avatar.hairColor}>
          <circle cx="49" cy="37" r="6" />
          <circle cx="56" cy="33" r="6.5" />
          <circle cx="65" cy="33" r="6.5" />
          <circle cx="71" cy="37" r="6" />
        </g>
      )}
      {avatar.hairStyle === 'bob' && (
        <path
          d="M42 50 C40 32, 80 32, 78 50 L74 47 C74 37, 46 37, 46 47 Z"
          fill={avatar.hairColor}
        />
      )}
      {avatar.hairStyle === 'puffs' && (
        <g fill={avatar.hairColor}>
          <circle cx="45" cy="35" r="7" />
          <circle cx="75" cy="35" r="7" />
          <path d="M47 39 C50 30, 70 30, 73 39 Z" />
        </g>
      )}

      {/* Cheeks, Eyes, Smile */}
      <circle cx="50" cy="53" r="3" fill="#f472b6" opacity="0.45" />
      <circle cx="70" cy="53" r="3" fill="#f472b6" opacity="0.45" />
      <circle cx="53.5" cy="48.5" r="2.6" fill="#1e293b" />
      <circle cx="66.5" cy="48.5" r="2.6" fill="#1e293b" />
      <circle cx="54.4" cy="47.5" r="1" fill="#ffffff" />
      <circle cx="67.4" cy="47.5" r="1" fill="#ffffff" />
      <path
        d="M55 55 Q60 59.5 65 55"
        fill="none"
        stroke="#1e293b"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Visor Glass + Shine */}
      <circle cx="60" cy="47" r="23" fill={`url(#full-visor-${uid})`} />
      <path
        d="M45 38 Q52 30 64 32"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.65"
      />
      {avatar.visorStyle === 'sparkle' && (
        <path
          d="M72 35 L73.6 38.5 L77 40 L73.6 41.5 L72 45 L70.4 41.5 L67 40 L70.4 38.5 Z"
          fill="#fef08a"
        />
      )}
    </svg>
  );
}
