import { useState } from 'react';
import { motion } from 'framer-motion';
import { Rocket, Sparkles } from 'lucide-react';
import { THEME_CONFIG } from '../../data/themes';
import type { AgeGroup } from '../../data/types';
import { DEFAULT_KID_NAME, useAppStore } from '../../store/useAppStore';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { AudioController } from '../common/AudioController';
import { PlanetOrb2D } from '../common/PlanetOrb2D';
import { SpaceAvatar } from '../common/SpaceAvatar';
import { CELESTIAL_BODIES } from '../../data/celestialBodies';
import { unlockAudio, useSoundFX } from '../../hooks/useSoundFX';
import { useNarrator } from '../../hooks/useNarrator';

const AGE_GROUPS: { value: AgeGroup; label: string; emoji: string }[] = [
  { value: '1-2', label: '1–2', emoji: '🍼' },
  { value: '3', label: '3', emoji: '⭐' },
  { value: '4', label: '4', emoji: '🚀' },
  { value: '5', label: '5', emoji: '🪐' },
];

export function OnboardingScreen() {
  const theme = useAppStore((s) => s.theme);
  const savedName = useAppStore((s) => s.kidName);
  const savedAge = useAppStore((s) => s.ageGroup);
  const avatar = useAppStore((s) => s.avatar);
  const setAvatarBuilderOpen = useAppStore((s) => s.setAvatarBuilderOpen);
  const startTourFromOnboarding = useAppStore((s) => s.startTourFromOnboarding);

  const [nameInput, setNameInput] = useState(savedName);
  const [selectedAge, setSelectedAge] = useState<AgeGroup>(savedAge);

  const { playClick, playSuccess } = useSoundFX();
  const { playWelcome } = useNarrator();
  const cfg = THEME_CONFIG[theme];

  const handleLaunch = () => {
    unlockAudio();
    playSuccess();
    playWelcome();
    startTourFromOnboarding(nameInput, selectedAge);
  };

  return (
    <div className="safe-area-pad relative z-10 flex h-full w-full flex-col justify-between">
      {/* Top Bar: Theme + Audio */}
      <header className="flex w-full items-center justify-between gap-2">
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border text-xl sm:h-12 sm:w-12 sm:text-2xl ${cfg.ui.panelBg} ${cfg.ui.panelBorder}`}
            aria-hidden="true"
          >
            👨‍🚀
          </span>
          <span className="hidden text-xl font-bold text-white drop-shadow sm:inline">
            Tiny Astronauts
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeSwitcher compact />
          <AudioController />
        </div>
      </header>

      {/* Main Landscape-Friendly Hero + Form */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-2 [@media(max-height:480px)]:py-0.5">
        <div className="grid w-full grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-8 [@media(max-height:480px)]:gap-4">
          {/* Left: Playful Solar System Mascot Showcase */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="hidden flex-col items-center justify-center md:col-span-5 md:flex"
          >
            <div className="relative flex h-64 w-64 items-center justify-center [@media(max-height:480px)]:h-40 [@media(max-height:480px)]:w-40">
              <div className="animate-gentle-float [@media(max-height:480px)]:scale-75">
                <PlanetOrb2D
                  body={CELESTIAL_BODIES.saturn}
                  theme={theme}
                  size={215}
                />
              </div>
              <motion.div
                animate={{ y: [-6, 8, -6], rotate: [-8, 4, -8] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -right-2 top-3 drop-shadow-xl"
              >
                <PlanetOrb2D
                  body={CELESTIAL_BODIES.earth}
                  theme={theme}
                  size={74}
                />
              </motion.div>
              <motion.div
                animate={{ y: [6, -7, 6], rotate: [8, -6, 8] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-2 left-0 drop-shadow-xl"
              >
                <PlanetOrb2D
                  body={CELESTIAL_BODIES.moon}
                  theme={theme}
                  size={54}
                />
              </motion.div>
            </div>
            <h1
              className={`mt-2 text-center text-4xl font-bold text-white drop-shadow-lg lg:text-5xl ${cfg.ui.headingTracking}`}
            >
              Tiny Astronauts
            </h1>
            <p className={`mt-1 text-center text-lg font-semibold ${cfg.ui.accentText}`}>
              Touch, giggle &amp; explore space!
            </p>
          </motion.div>

          {/* Right: Kid Name + Age Pills + Launch Button */}
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className={`border p-5 sm:p-7 md:col-span-7 [@media(max-height:480px)]:p-3.5 ${cfg.ui.panelBg} ${cfg.ui.panelBorder} ${cfg.ui.cardRadius} ${cfg.ui.panelShadow} backdrop-blur-lg`}
          >
            <div className="mb-4 text-center md:hidden">
              <div className="mx-auto mb-1 flex justify-center">
                <PlanetOrb2D
                  body={CELESTIAL_BODIES.saturn}
                  theme={theme}
                  size={86}
                />
              </div>
              <h1 className="text-3xl font-bold text-white">Tiny Astronauts</h1>
            </div>

            {/* Space Avatar Quick-Tap Builder + Name Row */}
            <div className="mb-5 flex items-center gap-3.5 [@media(max-height:480px)]:mb-2.5">
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  playClick();
                  setAvatarBuilderOpen(true);
                }}
                aria-label="Customize your space avatar"
                className="group relative flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-3xl border-2 border-white/25 bg-white/10 shadow-lg transition hover:scale-105 active:scale-95 [@media(max-height:480px)]:h-16 [@media(max-height:480px)]:w-16"
              >
                <SpaceAvatar avatar={avatar} size={76} className="[@media(max-height:480px)]:h-12 [@media(max-height:480px)]:w-12" />
                <span
                  className={`absolute -bottom-2 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold shadow ${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText}`}
                >
                  Dress Up
                </span>
              </button>

              <div className="flex-1">
                <label
                  htmlFor="kid-name-input"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-white/95 sm:text-base"
                >
                  <Sparkles className={`h-4 w-4 ${cfg.ui.accentText}`} />
                  Explorer Name{' '}
                  <span className="hidden text-xs font-semibold text-white/55 sm:inline">
                    (optional)
                  </span>
                </label>
                <input
                  id="kid-name-input"
                  type="text"
                  maxLength={20}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleLaunch();
                  }}
                  placeholder={DEFAULT_KID_NAME}
                  className="min-h-[54px] w-full rounded-2xl border-2 border-white/20 bg-black/25 px-4 text-lg font-bold text-white placeholder-white/40 outline-none transition focus:border-amber-300 focus:bg-black/35 sm:text-xl"
                />
              </div>
            </div>

            {/* Age Pill Selector */}
            <div className="mb-2 text-base font-bold text-white/95 sm:text-lg">
              How old are you?
            </div>
            <div
              role="radiogroup"
              aria-label="Age group"
              className="mb-6 grid grid-cols-4 gap-2.5 sm:gap-3 [@media(max-height:480px)]:mb-3 [@media(max-height:480px)]:gap-2"
            >
              {AGE_GROUPS.map((age) => {
                const active = selectedAge === age.value;
                return (
                  <button
                    key={age.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      unlockAudio();
                      playClick();
                      setSelectedAge(age.value);
                    }}
                    className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-2 py-2 text-center transition-transform active:scale-95 [@media(max-height:480px)]:min-h-[46px] [@media(max-height:480px)]:flex-row [@media(max-height:480px)]:gap-1.5 [@media(max-height:480px)]:py-1 ${
                      active
                        ? `${cfg.ui.chipActiveBg} ${cfg.ui.chipActiveText} ${cfg.ui.pillGlow} scale-[1.03] ring-2 ${cfg.ui.accentRing}`
                        : `${cfg.ui.chipBg} ${cfg.ui.chipText} border border-white/15`
                    }`}
                  >
                    <span className="text-xl leading-none" aria-hidden="true">
                      {age.emoji}
                    </span>
                    <span className="mt-1 text-lg font-extrabold leading-none">
                      {age.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Pulsing Launch CTA */}
            <motion.button
              type="button"
              onClick={handleLaunch}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className={`flex min-h-[68px] w-full animate-soft-pulse items-center justify-center gap-3 rounded-3xl px-6 text-2xl font-extrabold tracking-wide [@media(max-height:480px)]:min-h-[48px] [@media(max-height:480px)]:text-lg ${cfg.ui.primaryBtn}`}
            >
              <Rocket className="h-7 w-7" strokeWidth={2.6} />
              <span>LET&apos;S FLY!</span>
            </motion.button>
          </motion.section>
        </div>
      </main>

      {/* Bottom tiny safe hint */}
      <footer className="landscape-compact-hide flex justify-center pb-1">
        <span className="text-xs font-semibold text-white/55">
          Tap-friendly • Landscape ready • Works offline
        </span>
      </footer>
    </div>
  );
}
