# Tiny Astronauts — Interactive Solar System Tour (Ages ≤5)

A mobile/tablet-first, landscape-friendly web app for kids aged 5 and under (and their parents) to explore the solar system with large rounded tap targets, playful 3D planets, voice narration, zero backend, and live style switching.

## Run Locally

```bash
npm install
npm run dev
```

## Build & Typecheck

```bash
npm run typecheck
npm run build
npm run preview
```

## Highlights
- **No reading required:** Large rounded tap targets (≥56px), clear visual badges, and warm Web Speech API voice narration (`rate: 0.88`, `pitch: 1.12`).
- **Live 3-Style Switcher:** Toggle instantaneously between **Clay Toy** (`clay`), **Storybook** (`storybook`), and **Space Glow / Mini-NASA** (`nasa`) across both 2D UI and 3D WebGL scenes, with celebratory Web Audio pop/sparkle sounds and 250ms debounce.
- **Zero-asset audio:** Procedural Web Audio API synthesizer (`boop`, `twinkle`, `whoosh`, `success`, `themePop`).
- **Curated V1 Roster (27 worlds):** Sun, 8 planets, 4 dwarf planets (Pluto, Ceres, Eris, Haumea), and 14 curated moons with sticker passport persistence in `localStorage`.
- **Interactive 2D Travel Transition:** ~3s warp flight where kids tap passing twinkling stars.
- **Robust 3D Orbit View:** Theme-aware procedural `CanvasTexture` generators with explicit GPU disposal (`.dispose()` on textures, geometries, and materials), arrival lock (~1.5s), tap-to-boop wobble/shimmer/swirl/glow + sparkle bursts, and WebGL fallback.
- **Parent Gate:** Hold the lock button for ~1.4s to edit profile or reset stickers.

## Phase 2 Architecture Notes (Not Implemented in V1)
- Swap procedural textures for compressed `.webp` maps or `.glb` assets behind a loader flag.
- Blend pre-recorded voice clips for facts with TTS only for `"Hi {kidName}!"`.
- Add Milky Way & Andromeda particle-swirl scenes reachable from the map.
- Add a top-level World Tour mode reusing `useAppStore`, `useNarrator`, and `TravelTransition2D`.
- Package with Capacitor or port R3F scenes to Expo (`expo-gl`) for store distribution.
