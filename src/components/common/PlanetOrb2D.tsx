import { useId } from 'react';
import type { CelestialBody, VisualTheme } from '../../data/types';

interface PlanetOrb2DProps {
  body: CelestialBody;
  theme: VisualTheme;
  size: number;
  locked?: boolean;
  className?: string;
}

export function PlanetOrb2D({
  body,
  theme,
  size,
  locked = false,
  className = '',
}: PlanetOrb2DProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `orb-${body.id}-${uid}`;
  const clipId = `clip-${body.id}-${uid}`;
  const glowId = `glow-${body.id}-${uid}`;

  if (locked) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={className}
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="3.5"
          strokeDasharray="8 6"
        />
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fontSize="28"
          fontWeight="800"
          fill="rgba(255,255,255,0.38)"
        >
          ?
        </text>
      </svg>
    );
  }

  const isClay = theme === 'clay';
  const isStory = theme === 'storybook';
  const isNasa = theme === 'nasa';

  const rx = body.stretch ? 33 * body.stretch[0] * 0.85 : 34;
  const ry = body.stretch ? 33 * body.stretch[1] * 0.85 : 34;
  const hasRing = Boolean(body.ringColor);
  const ringTilt = body.id === 'uranus' ? -72 : -18;

  const secondary = body.secondaryColor ?? body.color;
  const accent = body.accentColor ?? '#ffffff';

  // Swirling spiral galaxy icon for Milky Way & Andromeda
  if (body.category === 'galaxy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="1" />
            <stop offset="32%" stopColor={body.color} stopOpacity="0.88" />
            <stop offset="72%" stopColor={secondary} stopOpacity="0.42" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill={`url(#${glowId})`} />
        <g transform="rotate(-24 50 50)">
          <path
            d="M 50 50 C 66 36, 84 40, 86 54"
            fill="none"
            stroke={body.color}
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 50 50 C 34 64, 16 60, 14 46"
            fill="none"
            stroke={secondary}
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 50 50 C 42 30, 56 18, 72 24"
            fill="none"
            stroke={accent}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M 50 50 C 58 70, 44 82, 28 76"
            fill="none"
            stroke={accent}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>
        <circle cx="50" cy="50" r="10" fill="#fffdf5" opacity="0.96" />
        <circle cx="24" cy="30" r="2.2" fill="#fff" opacity="0.9" />
        <circle cx="78" cy="72" r="2.2" fill="#fff" opacity="0.9" />
        <circle cx="74" cy="28" r="1.6" fill={accent} opacity="0.9" />
        <circle cx="26" cy="70" r="1.6" fill={accent} opacity="0.9" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id={gradId}
          cx={isClay ? '36%' : isStory ? '34%' : '30%'}
          cy={isClay ? '32%' : '30%'}
          r="72%"
        >
          <stop offset="0%" stopColor={body.color} stopOpacity="1" />
          <stop offset="68%" stopColor={body.color} stopOpacity="1" />
          <stop
            offset="100%"
            stopColor={isNasa ? '#081020' : secondary}
            stopOpacity={isNasa ? '0.96' : '1'}
          />
        </radialGradient>

        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop
            offset="55%"
            stopColor={body.atmosphereColor ?? body.color}
            stopOpacity={body.category === 'star' ? 0.55 : isNasa ? 0.48 : 0.3}
          />
          <stop
            offset="100%"
            stopColor={body.atmosphereColor ?? body.color}
            stopOpacity="0"
          />
        </radialGradient>

        <clipPath id={clipId}>
          <ellipse cx="50" cy="50" rx={rx} ry={ry} />
        </clipPath>
      </defs>

      {/* Outer atmospheric glow (Storybook & Space Glow, plus Sun always) */}
      {(body.category === 'star' || (!isClay && body.hasAtmosphereGlow)) && (
        <circle cx="50" cy="50" r="49" fill={`url(#${glowId})`} />
      )}

      {/* Back half of ring */}
      {hasRing && (
        <g transform={`rotate(${ringTilt} 50 50)`}>
          <path
            d="M 8 50 A 42 13 0 0 1 92 50"
            fill="none"
            stroke={body.ringSecondaryColor ?? body.ringColor}
            strokeWidth={isClay ? '8' : '6'}
            strokeLinecap="round"
            opacity="0.72"
          />
        </g>
      )}

      {/* Planet sphere body */}
      <ellipse
        cx="50"
        cy="50"
        rx={rx}
        ry={ry}
        fill={`url(#${gradId})`}
        stroke={isClay ? 'rgba(255,255,255,0.28)' : 'none'}
        strokeWidth={isClay ? '2' : '0'}
      />

      {/* Surface markings clipped to planet */}
      <g clipPath={`url(#${clipId})`}>
        {body.surfacePattern === 'earth' && (
          <>
            <path
              d="M28 36 C36 28, 48 34, 44 45 C40 52, 30 50, 26 42 Z"
              fill={secondary}
            />
            <path
              d="M52 50 C60 44, 72 52, 68 65 C62 72, 54 64, 52 56 Z"
              fill={secondary}
            />
            <path
              d="M36 62 C44 58, 48 70, 40 74 Z"
              fill={secondary}
              opacity="0.9"
            />
            <ellipse
              cx="56"
              cy="32"
              rx="14"
              ry="4.5"
              fill={accent}
              opacity={isClay ? 0.65 : 0.8}
            />
            <ellipse
              cx="34"
              cy="54"
              rx="10"
              ry="3.5"
              fill={accent}
              opacity={isClay ? 0.6 : 0.72}
            />
          </>
        )}

        {body.surfacePattern === 'banded' && (
          <>
            <rect x="10" y="28" width="80" height="8" fill={secondary} opacity="0.55" />
            <rect x="10" y="42" width="80" height="6" fill={accent} opacity="0.45" />
            <rect x="10" y="54" width="80" height="10" fill={secondary} opacity="0.5" />
            <rect x="10" y="68" width="80" height="5" fill={accent} opacity="0.35" />
            {body.id === 'jupiter' && (
              <ellipse cx="59" cy="58" rx="9" ry="5.5" fill="#d9534f" opacity="0.9" />
            )}
          </>
        )}

        {body.surfacePattern === 'cloudy' && (
          <>
            <ellipse cx="38" cy="38" rx="22" ry="6" fill={accent} opacity="0.32" />
            <ellipse cx="58" cy="54" rx="26" ry="7" fill={secondary} opacity="0.4" />
            <ellipse cx="44" cy="68" rx="18" ry="5" fill={accent} opacity="0.28" />
          </>
        )}

        {(body.surfacePattern === 'cratered' || body.surfacePattern === 'volcanic') && (
          <>
            <circle cx="38" cy="40" r="6" fill={secondary} opacity="0.65" />
            <circle cx="62" cy="48" r="8" fill={secondary} opacity="0.55" />
            <circle cx="48" cy="64" r="5" fill={secondary} opacity="0.6" />
            <circle cx="58" cy="30" r="3.5" fill={accent} opacity="0.55" />
          </>
        )}

        {body.surfacePattern === 'icy' && (
          <>
            <path
              d="M22 38 Q50 30 78 44"
              stroke={secondary}
              strokeWidth="2.5"
              fill="none"
              opacity="0.5"
            />
            <path
              d="M26 60 Q52 46 74 66"
              stroke={accent}
              strokeWidth="2.5"
              fill="none"
              opacity="0.7"
            />
          </>
        )}

        {body.surfacePattern === 'heart' && (
          <path
            d="M52 62 C52 62 39 54 39 46 C39 41 44 39 48 43 L52 47 L56 43 C60 39 65 41 65 46 C65 54 52 62 52 62 Z"
            fill={accent}
            opacity="0.92"
          />
        )}

        {body.surfacePattern === 'sun' && (
          <>
            <circle cx="42" cy="42" r="14" fill={accent} opacity="0.5" />
            <circle cx="60" cy="58" r="11" fill={secondary} opacity="0.45" />
          </>
        )}

        {/* Crescent shadow for NASA mode depth */}
        {isNasa && body.category !== 'star' && (
          <path
            d="M 55 12 A 38 38 0 0 1 55 88 A 28 38 0 0 0 55 12 Z"
            fill="#020617"
            opacity="0.42"
          />
        )}

        {/* Playful specular highlight pill */}
        <ellipse
          cx="36"
          cy="32"
          rx={isClay ? 9 : 7}
          ry={isClay ? 5 : 3.5}
          transform="rotate(-32 36 32)"
          fill="#ffffff"
          opacity={isClay ? 0.55 : isStory ? 0.42 : 0.25}
        />
      </g>

      {/* Cute subtle rim highlight for Storybook / NASA */}
      {!isClay && body.hasAtmosphereGlow && (
        <ellipse
          cx="50"
          cy="50"
          rx={rx}
          ry={ry}
          fill="none"
          stroke={body.atmosphereColor ?? '#bae6fd'}
          strokeWidth={isNasa ? 2 : 1.5}
          opacity={isNasa ? 0.72 : 0.45}
        />
      )}

      {/* Front half of ring */}
      {hasRing && (
        <g transform={`rotate(${ringTilt} 50 50)`}>
          <path
            d="M 8 50 A 42 13 0 0 0 92 50"
            fill="none"
            stroke={body.ringColor}
            strokeWidth={isClay ? '8' : '6'}
            strokeLinecap="round"
            opacity="0.96"
          />
          {!isClay && (
            <path
              d="M 13 50 A 37 10.5 0 0 0 87 50"
              fill="none"
              stroke="#fffdf2"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.6"
            />
          )}
        </g>
      )}

      {/* Extra sparkle dot for Storybook style */}
      {isStory && (
        <path
          d="M 82 22 L 83.8 27 L 89 28.8 L 83.8 30.6 L 82 35.6 L 80.2 30.6 L 75 28.8 L 80.2 27 Z"
          fill="#fde68a"
          opacity="0.92"
        />
      )}
    </svg>
  );
}
