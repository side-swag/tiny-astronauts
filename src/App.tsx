import { useEffect } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { THEME_CONFIG } from './data/themes';
import { useAppStore } from './store/useAppStore';
import { StarfieldBackdrop } from './components/common/StarfieldBackdrop';
import { ParentGateModal } from './components/common/ParentGate';
import { AvatarBuilderModal } from './components/common/AvatarBuilderModal';
import { OnboardingScreen } from './components/onboarding/OnboardingScreen';
import { GalaxyMap2D } from './components/map/GalaxyMap2D';
import { TravelTransition2D } from './components/travel/TravelTransition2D';
import { PlanetOrbitView } from './components/orbit/PlanetOrbitView';

export function App() {
  const phase = useAppStore((s) => s.phase);
  const theme = useAppStore((s) => s.theme);
  const cfg = THEME_CONFIG[theme];

  // Keep mobile browser chrome & body canvas color in sync with active theme
  useEffect(() => {
    document.body.style.backgroundColor = cfg.metaThemeColor;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', cfg.metaThemeColor);
    }
  }, [cfg.metaThemeColor]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-full w-full overflow-hidden">
        {/* Persistent theme-aware 2D starfield backdrop behind non-3D views */}
        {phase !== 'orbit' && <StarfieldBackdrop density={46} />}

        {/* Immediate non-blocking phase mount avoids AnimatePresence mode="wait" stalls */}
        <motion.div
          key={phase}
          initial={{ opacity: 0.45, scale: phase === 'orbit' ? 1.02 : 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative h-full w-full"
        >
          {phase === 'onboarding' && <OnboardingScreen />}
          {phase === 'map' && <GalaxyMap2D />}
          {phase === 'travel' && <TravelTransition2D />}
          {phase === 'orbit' && <PlanetOrbitView />}
        </motion.div>

        {/* Global Parent Gate & Space Avatar Builder modals accessible from any screen */}
        <ParentGateModal />
        <AvatarBuilderModal />

        {/* Vercel Speed Insights */}
        <SpeedInsights />
      </div>
    </MotionConfig>
  );
}

export default App;
