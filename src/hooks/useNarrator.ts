import { useCallback, useEffect, useState } from 'react';
import type { CelestialBody } from '../data/types';
import { getDisplayKidName, useAppStore } from '../store/useAppStore';

// Strongly prefer modern Neural / Natural / Enhanced / Siri-quality voices (used ONLY for custom kid name & missing-clip fallback)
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
let lastSpokenKey = '';
let lastSpokenAt = 0;
let activeSequenceToken = 0;

// Shared HTMLAudioElement for ElevenLabs studio MP3 clips
let sharedAudio: HTMLAudioElement | null = null;
const missingClips = new Set<string>();

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function stopSharedAudio(): void {
  if (!sharedAudio) return;
  try {
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.onplay = null;
  } catch {
    // Ignore pause errors on unstarted elements
  }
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

export function cancelNarration(): void {
  activeSequenceToken++;
  lastSpokenKey = '';
  lastSpokenAt = 0;
  stopSharedAudio();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synth errors on restricted browsers
  }
}

interface ClipQueueItem {
  clipPath?: string;
  fallbackText: string;
  /** Optional playback rate for studio MP3 (preserves pitch!) */
  playbackRate?: number;
  /** Force browser TTS (used ONLY for the personalized kid name!) */
  ttsOnly?: boolean;
  ttsRate?: number;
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

  const runTTS = useCallback(
    (
      text: string,
      token: number,
      rate = 0.94,
      onDone?: () => void
    ) => {
      if (token !== activeSequenceToken || useAppStore.getState().isMuted) {
        return;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onDone?.();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate;
        utterance.pitch = 1.03;
        utterance.volume = 1;

        const voice = pickBestHumanVoice();
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        }

        let finished = false;
        let watchdog = 0;
        const finish = () => {
          if (finished) return;
          finished = true;
          window.clearTimeout(watchdog);
          if (token === activeSequenceToken) {
            setIsSpeaking(false);
            onDone?.();
          }
        };

        // Safety watchdog: if a browser drops utterance.onend, advance cleanly to the ElevenLabs clip anyway!
        const estMs = Math.max(1600, Math.min(4500, text.length * 140 + 900));
        watchdog = window.setTimeout(finish, estMs);

        utterance.onstart = () => {
          if (token === activeSequenceToken) setIsSpeaking(true);
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        window.speechSynthesis.speak(utterance);
      } catch {
        onDone?.();
      }
    },
    []
  );

  const playSequence = useCallback(
    (items: ClipQueueItem[], dedupeKey: string) => {
      if (useAppStore.getState().isMuted) return;

      const now = performance.now();
      if (dedupeKey === lastSpokenKey && now - lastSpokenAt < 1800) return;

      cancelNarration();
      lastSpokenKey = dedupeKey;
      lastSpokenAt = now;
      const token = activeSequenceToken;

      const playStep = (index: number) => {
        if (token !== activeSequenceToken || useAppStore.getState().isMuted) {
          return;
        }
        if (index >= items.length) {
          setIsSpeaking(false);
          return;
        }

        const item = items[index];
        const next = () => playStep(index + 1);

        // Personalized kid name uses browser TTS only
        if (item.ttsOnly || !item.clipPath || missingClips.has(item.clipPath)) {
          runTTS(item.fallbackText, token, item.ttsRate ?? 0.94, next);
          return;
        }

        const audio = getSharedAudio();
        if (!audio) {
          runTTS(item.fallbackText, token, item.ttsRate ?? 0.94, next);
          return;
        }

        stopSharedAudio();
        audio.src = item.clipPath;
        audio.playbackRate = item.playbackRate ?? 1.0;
        // Preserve natural human pitch when slowing down fun facts
        const audioWithPitch = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        audioWithPitch.preservesPitch = true;
        audioWithPitch.webkitPreservesPitch = true;

        audio.onplay = () => {
          if (token === activeSequenceToken) setIsSpeaking(true);
        };
        audio.onended = () => {
          if (token === activeSequenceToken) {
            next();
          }
        };
        // Only mark clip missing on actual media load error (404/decode), NOT AbortError from navigation!
        audio.onerror = () => {
          if (token !== activeSequenceToken) return;
          if (item.clipPath) missingClips.add(item.clipPath);
          runTTS(item.fallbackText, token, item.ttsRate ?? 0.94, next);
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err: DOMException | Error) => {
            if (token !== activeSequenceToken) return;
            // AbortError happens when cancelling/switching clips quickly — do NOT blacklist the MP3!
            if (err?.name === 'AbortError') return;
            // NotAllowedError happens before user gesture — fallback just this once without blacklisting!
            if (err?.name === 'NotAllowedError') {
              runTTS(item.fallbackText, token, item.ttsRate ?? 0.94, next);
              return;
            }
            if (item.clipPath) missingClips.add(item.clipPath);
            runTTS(item.fallbackText, token, item.ttsRate ?? 0.94, next);
          });
        }
      };

      playStep(0);
    },
    [runTTS]
  );

  const speak = useCallback(
    (text: string, dedupeKey?: string) => {
      playSequence(
        [{ fallbackText: text, ttsOnly: true }],
        dedupeKey ?? text
      );
    },
    [playSequence]
  );

  /**
   * Hybrid Greeting:
   * - Speaks ONLY the custom kid name (if entered) with browser TTS
   * - Plays ElevenLabs studio MP3 for the entire planet greeting (+ trophy clip if newly unlocked!)
   */
  const speakGreeting = useCallback(
    (body: CelestialBody, isNewTrophy = false) => {
      const rawName = useAppStore.getState().kidName.trim();
      const friendlyIntro = body.greetingLine.replace(
        /^I am /,
        'Welcome! This is '
      );

      const queue: ClipQueueItem[] = [];
      if (rawName.length > 0) {
        queue.push({
          fallbackText: `Hi ${rawName}!`,
          ttsOnly: true,
          ttsRate: 0.96,
        });
      }
      queue.push({
        clipPath: `/audio/greetings/${body.id}.mp3`,
        fallbackText: friendlyIntro,
        playbackRate: 0.98,
      });
      if (isNewTrophy) {
        queue.push({
          clipPath: '/audio/common/trophy-earned.mp3',
          fallbackText: 'Yay! You earned a brand new space trophy!',
          playbackRate: 0.98,
        });
      }

      playSequence(queue, `greet:${body.id}`);
    },
    [playSequence]
  );

  /**
   * Fun Fact with slower toddler-friendly tempo (0.85x with preserved natural pitch!)
   */
  const speakFact = useCallback(
    (body: CelestialBody) => {
      playSequence(
        [
          {
            clipPath: '/audio/common/fact-intro.mp3',
            fallbackText: "Ooh, here's a fun fact!",
            playbackRate: 0.96,
          },
          {
            clipPath: `/audio/facts/${body.id}.mp3`,
            fallbackText: body.funFact,
            playbackRate: 0.85,
            ttsRate: 0.82,
          },
        ],
        `fact:${body.id}:${Math.floor(performance.now() / 1200)}`
      );
    },
    [playSequence]
  );

  const speakTravel = useCallback(
    (body: CelestialBody, isLongTrip = false) => {
      const line = isLongTrip
        ? `Here we go! Flying all the way to ${body.name}!`
        : `Off we go to ${body.name}!`;
      playSequence(
        [
          {
            clipPath: `/audio/travel/${body.id}.mp3`,
            fallbackText: line,
            playbackRate: 0.98,
          },
        ],
        `travel:${body.id}`
      );
    },
    [playSequence]
  );

  const playWelcome = useCallback(() => {
    const rawName = useAppStore.getState().kidName.trim();
    const queue: ClipQueueItem[] = [];
    if (rawName.length > 0) {
      queue.push({
        fallbackText: `Hi ${rawName}!`,
        ttsOnly: true,
        ttsRate: 0.96,
      });
    }
    queue.push({
      clipPath: '/audio/common/welcome.mp3',
      fallbackText: `Blast off, ${getDisplayKidName(rawName)}! Pick a planet to visit!`,
      playbackRate: 0.98,
    });
    playSequence(queue, 'common:welcome');
  }, [playSequence]);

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
