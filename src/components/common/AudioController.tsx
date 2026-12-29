import { Volume2, VolumeX } from 'lucide-react';
import { THEME_CONFIG } from '../../data/themes';
import { useAppStore } from '../../store/useAppStore';
import { cancelNarration } from '../../hooks/useNarrator';
import { playToneClick, unlockAudio } from '../../hooks/useSoundFX';

export function AudioController() {
  const isMuted = useAppStore((s) => s.isMuted);
  const toggleMute = useAppStore((s) => s.toggleMute);
  const theme = useAppStore((s) => s.theme);
  const cfg = THEME_CONFIG[theme];

  const handleToggle = () => {
    if (!isMuted) {
      cancelNarration();
      toggleMute();
    } else {
      toggleMute();
      unlockAudio();
      setTimeout(() => playToneClick(), 15);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isMuted ? 'Turn sound on' : 'Mute sound'}
      aria-pressed={!isMuted}
      className={`landscape-icon-btn flex min-h-[48px] min-w-[48px] sm:min-h-[56px] sm:min-w-[56px] items-center justify-center rounded-full border backdrop-blur-md transition-all active:scale-95 ${
        isMuted
          ? 'bg-rose-500/85 border-rose-200/50 text-white shadow-lg'
          : `${cfg.ui.secondaryBtn} ${cfg.ui.panelBorder}`
      }`}
    >
      {isMuted ? (
        <VolumeX className="h-6 w-6" strokeWidth={2.6} />
      ) : (
        <Volume2 className="h-6 w-6" strokeWidth={2.6} />
      )}
    </button>
  );
}
