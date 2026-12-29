#!/usr/bin/env node
/**
 * Batch-generates all 84 warm ElevenLabs narration MP3 clips for Tiny Astronauts.
 *
 * Usage:
 *   ELEVENLABS_API_KEY="your-key" node scripts/generate-elevenlabs-audio.mjs --dry-run
 *   ELEVENLABS_API_KEY="your-key" node scripts/generate-elevenlabs-audio.mjs
 *   ELEVENLABS_API_KEY="your-key" ELEVENLABS_VOICE_ID="your-voice-id" node scripts/generate-elevenlabs-audio.mjs
 *
 * Or place ELEVENLABS_API_KEY=... inside tiny-astronauts/.env.local (gitignored).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'audio');

// Load .env.local if present (without overriding existing shell env vars)
function loadDotEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnvLocal();

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const FORCE = args.includes('--force');
const voiceFlagIdx = args.indexOf('--voice');
const CLI_VOICE = voiceFlagIdx !== -1 ? args[voiceFlagIdx + 1] : undefined;

const API_KEY = process.env.ELEVENLABS_API_KEY || '';
// Default: Sarah (EXAVITQu4vr4xnSDxMaL) — warm, friendly, natural English voice
const VOICE_ID =
  CLI_VOICE || process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
const OUTPUT_FORMAT = 'mp3_44100_64';

const CLIPS = [
  // Common clips (3)
  {
    file: 'common/welcome.mp3',
    text: 'Blast off, little astronaut! Pick a planet to visit!',
  },
  {
    file: 'common/fact-intro.mp3',
    text: "Ooh, here's a fun fact!",
  },
  {
    file: 'common/trophy-earned.mp3',
    text: 'Yay! You earned a brand new space trophy!',
  },

  // Sun & 8 Planets
  {
    file: 'greetings/sun.mp3',
    text: 'Welcome! This is the Sun! I keep everyone warm and bright!',
  },
  { file: 'facts/sun.mp3', text: 'I am a giant glowing star!' },
  { file: 'travel/sun.mp3', text: 'Off we go to the Sun!' },

  {
    file: 'greetings/mercury.mp3',
    text: 'Welcome! This is Mercury! I zoom super fast around the Sun!',
  },
  { file: 'facts/mercury.mp3', text: 'I am the smallest, speedy planet!' },
  { file: 'travel/mercury.mp3', text: 'Off we go to Mercury!' },

  {
    file: 'greetings/venus.mp3',
    text: 'Welcome! This is Venus! I wear thick, golden sparkly clouds!',
  },
  { file: 'facts/venus.mp3', text: 'I am the hottest, brightest planet!' },
  { file: 'travel/venus.mp3', text: 'Off we go to Venus!' },

  {
    file: 'greetings/earth.mp3',
    text: 'Welcome! This is Earth! Your cozy blue and green home!',
  },
  {
    file: 'facts/earth.mp3',
    text: 'Ocean waves, trees, and you live here!',
  },
  { file: 'travel/earth.mp3', text: 'Off we go to Earth!' },

  {
    file: 'greetings/mars.mp3',
    text: 'Welcome! This is Mars! Look at those dusty red hills!',
  },
  { file: 'facts/mars.mp3', text: 'Friendly robots roll on my red sand!' },
  { file: 'travel/mars.mp3', text: 'Off we go to Mars!' },

  {
    file: 'greetings/jupiter.mp3',
    text: 'Welcome! This is Jupiter! The biggest bouncy gas giant!',
  },
  { file: 'facts/jupiter.mp3', text: 'I have a giant swirling red spot!' },
  {
    file: 'travel/jupiter.mp3',
    text: 'Here we go! Flying all the way to Jupiter!',
  },

  {
    file: 'greetings/saturn.mp3',
    text: 'Welcome! This is Saturn! Look at those giant sparkly rings!',
  },
  { file: 'facts/saturn.mp3', text: 'My pretty rings are ice and rocks!' },
  {
    file: 'travel/saturn.mp3',
    text: 'Here we go! Flying all the way to Saturn!',
  },

  {
    file: 'greetings/uranus.mp3',
    text: 'Welcome! This is Uranus! I like to roll sideways through space!',
  },
  { file: 'facts/uranus.mp3', text: 'I tip on my side and spin!' },
  {
    file: 'travel/uranus.mp3',
    text: 'Here we go! Flying all the way to Uranus!',
  },

  {
    file: 'greetings/neptune.mp3',
    text: 'Welcome! This is Neptune! Whoosh go those chilly blue winds!',
  },
  { file: 'facts/neptune.mp3', text: 'Super fast winds zoom around me!' },
  {
    file: 'travel/neptune.mp3',
    text: 'Here we go! Flying all the way to Neptune!',
  },

  // Dwarf Planets (4)
  {
    file: 'greetings/pluto.mp3',
    text: 'Welcome! This is Pluto! Look at the snowy heart right on my tummy!',
  },
  { file: 'facts/pluto.mp3', text: 'My icy plain looks like a heart!' },
  {
    file: 'travel/pluto.mp3',
    text: 'Here we go! Flying all the way to Pluto!',
  },

  {
    file: 'greetings/ceres.mp3',
    text: 'Welcome! This is Ceres! Hiding inside the rocky asteroid belt!',
  },
  { file: 'facts/ceres.mp3', text: 'I am tiny with shiny bright spots!' },
  {
    file: 'travel/ceres.mp3',
    text: 'Here we go! Flying all the way to Ceres!',
  },

  {
    file: 'greetings/eris.mp3',
    text: 'Welcome! This is Eris! Way out in the sparkly cold!',
  },
  { file: 'facts/eris.mp3', text: 'I am covered in bright shiny frost!' },
  {
    file: 'travel/eris.mp3',
    text: 'Here we go! Flying all the way to Eris!',
  },

  {
    file: 'greetings/haumea.mp3',
    text: 'Welcome! This is Haumea! Shaped just like a spinning egg!',
  },
  { file: 'facts/haumea.mp3', text: 'I spin so fast I stretch oval!' },
  {
    file: 'travel/haumea.mp3',
    text: 'Here we go! Flying all the way to Haumea!',
  },

  // Moons (14)
  {
    file: 'greetings/moon.mp3',
    text: 'Welcome! This is the Moon! Smiling down at Earth every night!',
  },
  {
    file: 'facts/moon.mp3',
    text: 'Astronauts hopped right across my craters!',
  },
  { file: 'travel/moon.mp3', text: 'Off we go to the Moon!' },

  {
    file: 'greetings/phobos.mp3',
    text: 'Welcome! This is Phobos! A bumpy little potato moon!',
  },
  {
    file: 'facts/phobos.mp3',
    text: 'I zoom around Mars three times daily!',
  },
  { file: 'travel/phobos.mp3', text: 'Off we go to Phobos!' },

  {
    file: 'greetings/deimos.mp3',
    text: "Welcome! This is Deimos! Mars's tiniest, shy little moon!",
  },
  { file: 'facts/deimos.mp3', text: 'I am small, smooth, and super cute!' },
  { file: 'travel/deimos.mp3', text: 'Off we go to Deimos!' },

  {
    file: 'greetings/io.mp3',
    text: 'Welcome! This is Io! Looking just like a cheesy volcano pizza!',
  },
  {
    file: 'facts/io.mp3',
    text: 'I have lots of bubbly yellow volcanoes!',
  },
  { file: 'travel/io.mp3', text: 'Off we go to Io!' },

  {
    file: 'greetings/europa.mp3',
    text: 'Welcome! This is Europa! A splashy ocean hides under the ice!',
  },
  {
    file: 'facts/europa.mp3',
    text: 'Criss-cross lines paint my icy shell!',
  },
  { file: 'travel/europa.mp3', text: 'Off we go to Europa!' },

  {
    file: 'greetings/ganymede.mp3',
    text: 'Welcome! This is Ganymede! The biggest moon of all!',
  },
  {
    file: 'facts/ganymede.mp3',
    text: 'I am even bigger than planet Mercury!',
  },
  { file: 'travel/ganymede.mp3', text: 'Off we go to Ganymede!' },

  {
    file: 'greetings/callisto.mp3',
    text: 'Welcome! This is Callisto! Freckles that sparkle like tiny stars!',
  },
  {
    file: 'facts/callisto.mp3',
    text: 'I have the most craters in space!',
  },
  { file: 'travel/callisto.mp3', text: 'Off we go to Callisto!' },

  {
    file: 'greetings/titan.mp3',
    text: 'Welcome! This is Titan! Hiding inside fuzzy orange clouds!',
  },
  {
    file: 'facts/titan.mp3',
    text: 'Rainy puddles splash under my golden haze!',
  },
  { file: 'travel/titan.mp3', text: 'Off we go to Titan!' },

  {
    file: 'greetings/enceladus.mp3',
    text: 'Welcome! This is Enceladus! Sneezing sparkly ice snow into space!',
  },
  {
    file: 'facts/enceladus.mp3',
    text: 'I spray giant fountains of snowy ice!',
  },
  { file: 'travel/enceladus.mp3', text: 'Off we go to Enceladus!' },

  {
    file: 'greetings/mimas.mp3',
    text: 'Welcome! This is Mimas! Look at that giant round smile crater!',
  },
  {
    file: 'facts/mimas.mp3',
    text: 'One huge crater makes me look funny!',
  },
  { file: 'travel/mimas.mp3', text: 'Off we go to Mimas!' },

  {
    file: 'greetings/miranda.mp3',
    text: 'Welcome! This is Miranda! Looking like a fun bumpy puzzle!',
  },
  {
    file: 'facts/miranda.mp3',
    text: 'I have giant curvy cliffs and canyons!',
  },
  { file: 'travel/miranda.mp3', text: 'Off we go to Miranda!' },

  {
    file: 'greetings/titania.mp3',
    text: "Welcome! This is Titania! Uranus's biggest icy friend!",
  },
  {
    file: 'facts/titania.mp3',
    text: 'Deep snowy valleys wrap all around me!',
  },
  { file: 'travel/titania.mp3', text: 'Off we go to Titania!' },

  {
    file: 'greetings/triton.mp3',
    text: "Welcome! This is Triton! Orbiting backwards because I'm silly!",
  },
  { file: 'facts/triton.mp3', text: 'My pink ice looks like melon skin!' },
  { file: 'travel/triton.mp3', text: 'Off we go to Triton!' },

  {
    file: 'greetings/proteus.mp3',
    text: 'Welcome! This is Proteus! Bumpy, dark, and super cozy!',
  },
  { file: 'facts/proteus.mp3', text: 'I am shaped almost like a pillow!' },
  { file: 'travel/proteus.mp3', text: 'Off we go to Proteus!' },
];

const totalChars = CLIPS.reduce((acc, c) => acc + c.text.length, 0);

async function synthesizeClip(clip) {
  const destPath = path.join(OUT_DIR, clip.file);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    VOICE_ID
  )}?output_format=${OUTPUT_FORMAT}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: clip.text,
      model_id: MODEL_ID,
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.78,
        style: 0.45,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `HTTP ${res.status} on ${clip.file}: ${errText.slice(0, 240)}`
    );
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buffer);
  return buffer.byteLength;
}

async function main() {
  console.log(
    `Tiny Astronauts ElevenLabs generator — ${CLIPS.length} clips, ${totalChars.toLocaleString()} total characters`
  );
  console.log(`Voice ID: ${VOICE_ID} | Model: ${MODEL_ID} | Out: public/audio/`);

  if (DRY_RUN) {
    console.log('\n[DRY RUN] Would generate:');
    for (const c of CLIPS) {
      const exists = fs.existsSync(path.join(OUT_DIR, c.file));
      console.log(`  ${exists && !FORCE ? 'SKIP' : 'MAKE'}  ${c.file} (${c.text.length} chars)`);
    }
    return;
  }

  if (!API_KEY) {
    console.error(
      '\nMissing ELEVENLABS_API_KEY! Add it to .env.local or pass it in your shell:\n' +
        '  ELEVENLABS_API_KEY="sk_..." npm run audio:generate\n'
    );
    process.exit(1);
  }

  let created = 0;
  let skipped = 0;

  for (let i = 0; i < CLIPS.length; i++) {
    const clip = CLIPS[i];
    const destPath = path.join(OUT_DIR, clip.file);

    if (!FORCE && fs.existsSync(destPath)) {
      skipped++;
      continue;
    }

    process.stdout.write(`[${i + 1}/${CLIPS.length}] ${clip.file} ... `);
    const bytes = await synthesizeClip(clip);
    created++;
    console.log(`OK (${Math.round(bytes / 1024)} KB)`);

    // Gentle pacing so we never trip rate limits
    await new Promise((r) => setTimeout(r, 120));
  }

  console.log(
    `\nDone! Created ${created} new MP3s, skipped ${skipped} existing.`
  );
}

main().catch((err) => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});
