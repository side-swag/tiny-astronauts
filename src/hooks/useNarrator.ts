import { useCallback, useEffect, useState } from 'react';
import type { CelestialBody } from '../data/types';
import { useAppStore } from '../store/useAppStore';

// Emergency TTS fallback voice preferences (used ONLY if an MP3 genuinely returns 404)
const HIGH_QUALITY_KEYWORDS = [
  'natural',
  'neural',
  'online',
  'enhanced',
  'premium',
  'studio',
  'siri',
  'wavenet',
];

const WARM_VOICE_NAMES = [
  'ava',
  'zoe',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'maya',
  'emma',
  'google uk english female',
  'google us english',
  'samantha',
  'karen',
  'moira',
  'tessa',
  'allison',
  'susan',
  'nicky',
];

const AVOID_VOICE_KEYWORDS = [
  'compact',
  'espeak',
  'fred',
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'deranged',
  'good news',
  'hysterical',
  'pipe organ',
  'trinoids',
  'whisper',
  'zarvox',
  'junior',
  'kathy',
  'ralph',
  'superstar',
  'wobble',
  'organ',
  'jester',
  'eddy',
  'flo',
  'grandma',
  'grandpa',
  'reed',
  'rocko',
  'sandy',
  'shelley',
];

let voiceListenerBound = false;
let activePlayToken = 0;

// Active playback handles — strictly ONE sound plays at a time
let activeAudioEl: HTMLAudioElement | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let narrationCtx: AudioContext | null = null;

// Clean in-memory caches (never poisoned by AbortError or byte-range races!)
const audioDataCache = new Map<string, { blobUrl: string; arrayBuffer: ArrayBuffer }>();
const notFoundClips = new Set<string>();

function getNarrationCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!narrationCtx) {
    narrationCtx = new AudioCtx();
  }
  if (narrationCtx.state === 'suspended') {
    narrationCtx.resume().catch(() => {
      // Ignore autoplay block until next gesture
    });
  }
  return narrationCtx;
}

/** Call inside user tap handlers to keep Web Audio unlocked for post-travel greetings */
export function unlockNarratorAudio(): void {
  getNarrationCtx();
}

function stopAllPlayback(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.onplay = null;
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore pause errors
    }
    activeAudioEl = null;
  }

  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // Ignore if already stopped
    }
    activeBufferSource = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synth errors
    }
  }
}

export function cancelNarration(): void {
  activePlayToken++;
  stopAllPlayback();
}

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (
    lang.startsWith('en-us') ||
    lang.startsWith('en-gb') ||
    lang.startsWith('en-au')
  ) {
    score += 18;
  } else if (lang.startsWith('en')) {
    score += 10;
  } else {
    score -= 100;
  }

  for (const kw of HIGH_QUALITY_KEYWORDS) {
    if (name.includes(kw)) score += 35;
  }

  for (let i = 0; i < WARM_VOICE_NAMES.length; i++) {
    if (name.includes(WARM_VOICE_NAMES[i])) {
      score += 26 - Math.min(18, i);
      break;
    }
  }

  if (!voice.localService) {
    score += 14;
  }

  for (const bad of AVOID_VOICE_KEYWORDS) {
    if (name.includes(bad)) score -= 80;
  }

  return score;
}

export interface RankedVoiceOption {
  uri: string;
  name: string;
  lang: string;
  score: number;
}

export function getRankedEnglishVoices(): RankedVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .map((v) => ({
      uri: v.voiceURI,
      name: v.name,
      lang: v.lang,
      score: scoreVoice(v),
    }))
    .sort((a, b) => b.score - a.score);
}

function pickBestHumanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (!voiceListenerBound) {
    voiceListenerBound = true;
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      pickBestHumanVoice();
    });
  }

  const preferredURI = useAppStore.getState().preferredVoiceURI;
  if (preferredURI) {
    const manual = voices.find((v) => v.voiceURI === preferredURI);
    if (manual) return manual;
  }

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const voice of voices) {
    const s = scoreVoice(voice);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }
  return best;
}

/** Fetches the full MP3 cleanly once (avoids Chromium byte-range abort bugs) */
async function loadClipData(
  clipPath: string
): Promise<{ blobUrl: string; arrayBuffer: ArrayBuffer } | null> {
  if (notFoundClips.has(clipPath)) return null;
  const cached = audioDataCache.get(clipPath);
  if (cached) return cached;

  try {
    const res = await fetch(clipPath);
    if (!res.ok) {
      // Only mark missing on real 404/410 responses
      if (res.status === 404 || res.status === 410) {
        notFoundClips.add(clipPath);
      }
      return null;
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Guard against Vite SPA fallback returning index.html for a missing MP3!
    if (contentType.includes('text/html')) {
      notFoundClips.add(clipPath);
      return null;
    }

    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength < 256) {
      notFoundClips.add(clipPath);
      return null;
    }

    const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
    const blobUrl = URL.createObjectURL(blob);
    const entry = { blobUrl, arrayBuffer };
    audioDataCache.set(clipPath, entry);
    return entry;
  } catch {
    return null;
  }
}

export function useNarrator() {
  const isMuted = useAppStore((s) => s.isMuted);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    pickBestHumanVoice();
  }, []);

  useEffect(() => {
    if (isMuted) {
      cancelNarration();
      setIsSpeaking(false);
    }
  }, [isMuted]);

  const stop = useCallback(() => {
    cancelNarration();
    setIsSpeaking(false);
  }, []);

  const fallbackSpeak = useCallback((text: string, token: number, rate = 0.92) => {
    if (token !== activePlayToken || useAppStore.getState().isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      stopAllPlayback();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = 1.02;
      utterance.volume = 1;

      const voice = pickBestHumanVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }

      utterance.onstart = () => {
        if (token === activePlayToken) setIsSpeaking(true);
      };
      utterance.onend = () => {
        if (token === activePlayToken) setIsSpeaking(false);
      };
      utterance.onerror = () => {
        if (token === activePlayToken) setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  }, []);

  const playViaWebAudio = useCallback(
    async (
      arrayBuffer: ArrayBuffer,
      playbackRate: number,
      token: number
    ): Promise<boolean> => {
      const ctx = getNarrationCtx();
      if (!ctx || token !== activePlayToken || useAppStore.getState().isMuted) {
        return false;
      }
      try {
        // Clone because decodeAudioData detaches the passed buffer
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        if (token !== activePlayToken || useAppStore.getState().isMuted) {
          return false;
        }
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.playbackRate.value = playbackRate;
        source.connect(ctx.destination);
        activeBufferSource = source;
        setIsSpeaking(true);
        source.onended = () => {
          if (activeBufferSource === source) {
            activeBufferSource = null;
          }
          if (token === activePlayToken) {
            setIsSpeaking(false);
          }
        };
        source.start(0);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const playClip = useCallback(
    async (clipPath: string, fallbackText: string, playbackRate = 1.0) => {
      if (useAppStore.getState().isMuted) return;

      cancelNarration();
      const token = activePlayToken;

      const data = await loadClipData(clipPath);
      if (token !== activePlayToken || useAppStore.getState().isMuted) return;

      if (!data) {
        fallbackSpeak(fallbackText, token, playbackRate < 0.9 ? 0.84 : 0.92);
        return;
      }

      // Primary: fresh HTMLAudioElement from full cached Blob URL (zero range aborts + preservesPitch!)
      const audio = new Audio(data.blobUrl);
      audio.volume = 1;
      audio.muted = false;
      audio.playbackRate = playbackRate;
      const audioWithPitch = audio as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      audioWithPitch.preservesPitch = true;
      audioWithPitch.webkitPreservesPitch = true;

      activeAudioEl = audio;

      audio.onplay = () => {
        if (token === activePlayToken) setIsSpeaking(true);
      };
      audio.onended = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
        if (token === activePlayToken) setIsSpeaking(false);
      };
      audio.onerror = async () => {
        if (token !== activePlayToken) return;
        if (activeAudioEl === audio) activeAudioEl = null;
        const ok = await playViaWebAudio(data.arrayBuffer, playbackRate, token);
        if (!ok && token === activePlayToken) {
          fallbackSpeak(fallbackText, token, playbackRate < 0.9 ? 0.84 : 0.92);
        }
      };

      try {
        await audio.play();
      } catch (err) {
        if (token !== activePlayToken) return;
        if ((err as Error)?.name === 'AbortError') return;
        if (activeAudioEl === audio) activeAudioEl = null;
        // Autoplay fallback: play the SAME ElevenLabs MP3 via unlocked Web Audio API (no robotic TTS!)
        const ok = await playViaWebAudio(data.arrayBuffer, playbackRate, token);
        if (!ok && token === activePlayToken) {
          fallbackSpeak(fallbackText, token, playbackRate < 0.9 ? 0.84 : 0.92);
        }
      }
    },
    [fallbackSpeak, playViaWebAudio]
  );

  const speak = useCallback(
    (text: string) => {
      if (useAppStore.getState().isMuted) return;
      cancelNarration();
      fallbackSpeak(text, activePlayToken, 0.94);
    },
    [fallbackSpeak]
  );

  // Pure ElevenLabs greeting — zero overlap, zero "Hi {name}!"
  const speakGreeting = useCallback(
    (body: CelestialBody, _isNewTrophy = false) => {
      const friendlyIntro = body.greetingLine.replace(
        /^I am /,
        'Welcome! This is '
      );
      void playClip(`/audio/greetings/${body.id}.mp3`, friendlyIntro, 0.98);
    },
    [playClip]
  );

  // Pure ElevenLabs fact at slower toddler tempo (0.86x with natural pitch preserved!)
  const speakFact = useCallback(
    (body: CelestialBody) => {
      void playClip(`/audio/facts/${body.id}.mp3?v=2`, body.funFact, 0.86);
    },
    [playClip]
  );

  // Quiet travel (rocket whoosh + star/rock SFX only — no conflicting voice!)
  const speakTravel = useCallback(
    (_body: CelestialBody, _isLongTrip = false) => {
      cancelNarration();
    },
    []
  );

  // Pure ElevenLabs welcome clip
  const playWelcome = useCallback(() => {
    void playClip(
      '/audio/common/welcome.mp3',
      'Blast off, little astronaut! Pick a planet to visit!',
      0.98
    );
  }, [playClip]);

  return {
    speak,
    speakGreeting,
    speakFact,
    speakTravel,
    playWelcome,
    stop,
    isSpeaking,
  };
}
