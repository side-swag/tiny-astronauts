/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: [
          '"Fredoka"',
          '"Nunito"',
          'ui-rounded',
          '"Hiragino Maru Gothic ProN"',
          'Quicksand',
          'Comfortaa',
          'system-ui',
          'sans-serif',
        ],
        body: [
          '"Nunito"',
          '"Fredoka"',
          'ui-rounded',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.35', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.18)' },
        },
        gentleFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        softPulse: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        sunGlow: {
          '0%, 100%': { filter: 'brightness(1) drop-shadow(0 0 18px rgba(255,204,77,0.55))' },
          '50%': { filter: 'brightness(1.1) drop-shadow(0 0 32px rgba(255,176,59,0.85))' },
        },
      },
      animation: {
        twinkle: 'twinkle 3.2s ease-in-out infinite',
        'gentle-float': 'gentleFloat 4.2s ease-in-out infinite',
        'soft-pulse': 'softPulse 2.4s ease-in-out infinite',
        'sun-glow': 'sunGlow 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
