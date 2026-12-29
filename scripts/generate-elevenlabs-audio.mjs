#!/usr/bin/env node
/**
 * Batch-generates warm ElevenLabs narration MP3 clips for Tiny Astronauts (90 clips total).
 *
 * Flags:
 *   --dry-run        Preview clips & character budget without calling the API
 *   --force          Overwrite existing MP3 files
 *   --facts-only     Only regenerate facts/*.mp3 (great after expanding fact text)
 *   --galaxies-only  Only generate Milky Way & Andromeda clips
 *   --voice <id>     Override ELEVENLABS_VOICE_ID
 *
 * Usage:
 *   ELEVENLABS_API_KEY="sk_..." npm run audio:generate
 *   ELEVENLABS_API_KEY="sk_..." node scripts/generate-elevenlabs-audio.mjs --facts-only --force
 *   ELEVENLABS_API_KEY="sk_..." node scripts/generate-elevenlabs-audio.mjs --galaxies-only
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'audio');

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
const FACTS_ONLY = args.includes('--facts-only');
const GALAXIES_ONLY = args.includes('--galaxies-only');
const voiceFlagIdx = args.indexOf('--voice');
const CLI_VOICE = voiceFlagIdx !== -1 ? args[voiceFlagIdx + 1] : undefined;

const API_KEY = process.env.ELEVENLABS_API_KEY || '';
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
  { file: 'greetings/sun.mp3', text: 'Welcome! This is the Sun! I keep everyone warm and bright!' },
  {
    file: 'facts/sun.mp3',
    text: 'I am a giant glowing star made of super hot light! Every single planet dances around me in a big circle, and my warm sunshine helps flowers, trees, and animals grow on Earth.',
  },
  { file: 'travel/sun.mp3', text: 'Off we go to the Sun!' },

  { file: 'greetings/mercury.mp3', text: 'Welcome! This is Mercury! I zoom super fast around the Sun!' },
  {
    file: 'facts/mercury.mp3',
    text: 'I am the smallest, speediest planet in our solar system! Because I live so close to the Sun, my sunny side gets super toasty while my shady side stays chilly and dark.',
  },
  { file: 'travel/mercury.mp3', text: 'Off we go to Mercury!' },

  { file: 'greetings/venus.mp3', text: 'Welcome! This is Venus! I wear thick, golden sparkly clouds!' },
  {
    file: 'facts/venus.mp3',
    text: 'I am the hottest and brightest planet in the whole sky! Thick golden clouds wrap around me like a cozy blanket, trapping warm sunshine all day and all night.',
  },
  { file: 'travel/venus.mp3', text: 'Off we go to Venus!' },

  { file: 'greetings/earth.mp3', text: 'Welcome! This is Earth! Your cozy blue and green home!' },
  {
    file: 'facts/earth.mp3',
    text: 'I am the only planet we know where ocean waves splash, birds sing, and kids giggle and play! My fluffy white clouds and air keep every living creature safe and cozy.',
  },
  { file: 'travel/earth.mp3', text: 'Off we go to Earth!' },

  { file: 'greetings/mars.mp3', text: 'Welcome! This is Mars! Look at those dusty red hills!' },
  {
    file: 'facts/mars.mp3',
    text: 'Friendly robot rovers roll right across my dusty red sand taking pictures! I also have the tallest volcano mountain in our entire solar system, way taller than any mountain on Earth.',
  },
  { file: 'travel/mars.mp3', text: 'Off we go to Mars!' },

  { file: 'greetings/jupiter.mp3', text: 'Welcome! This is Jupiter! The biggest bouncy gas giant!' },
  {
    file: 'facts/jupiter.mp3',
    text: 'I am so gigantic that every other planet could fit right inside me! My giant red spot is actually a huge swirling wind storm that has been spinning for hundreds of years.',
  },
  { file: 'travel/jupiter.mp3', text: 'Here we go! Flying all the way to Jupiter!' },

  { file: 'greetings/saturn.mp3', text: 'Welcome! This is Saturn! Look at those giant sparkly rings!' },
  {
    file: 'facts/saturn.mp3',
    text: 'My sparkling rings are made of billions of icy snowballs and shiny space rocks! Even though my rings stretch out super wide, I am so light and fluffy I could almost float in a giant bathtub.',
  },
  { file: 'travel/saturn.mp3', text: 'Here we go! Flying all the way to Saturn!' },

  { file: 'greetings/uranus.mp3', text: 'Welcome! This is Uranus! I like to roll sideways through space!' },
  {
    file: 'facts/uranus.mp3',
    text: 'I am a chilly blue-green ice giant who loves to roll sideways like a giant bowling ball! I even have delicate tilted rings that spin up and down around my belly.',
  },
  { file: 'travel/uranus.mp3', text: 'Here we go! Flying all the way to Uranus!' },

  { file: 'greetings/neptune.mp3', text: 'Welcome! This is Neptune! Whoosh go those chilly blue winds!' },
  {
    file: 'facts/neptune.mp3',
    text: 'Whoosh! I have the fastest, windiest storms in the entire solar system! I live way out in the deep blue dark, so it takes me a super long time to go all the way around the Sun once.',
  },
  { file: 'travel/neptune.mp3', text: 'Here we go! Flying all the way to Neptune!' },

  // Dwarf Planets (4)
  { file: 'greetings/pluto.mp3', text: 'Welcome! This is Pluto! Look at the snowy heart right on my tummy!' },
  {
    file: 'facts/pluto.mp3',
    text: 'I am a cozy little icy world way past Neptune with a giant bright snowy heart painted right on my belly! I have tall mountains made of frozen ice and a best friend moon named Charon.',
  },
  { file: 'travel/pluto.mp3', text: 'Here we go! Flying all the way to Pluto!' },

  { file: 'greetings/ceres.mp3', text: 'Welcome! This is Ceres! Hiding inside the rocky asteroid belt!' },
  {
    file: 'facts/ceres.mp3',
    text: 'I am the biggest round friend living right inside the rocky asteroid belt between Mars and Jupiter! Look closely and you can spot shiny white salt dots twinkling inside my craters.',
  },
  { file: 'travel/ceres.mp3', text: 'Here we go! Flying all the way to Ceres!' },

  { file: 'greetings/eris.mp3', text: 'Welcome! This is Eris! Way out in the sparkly cold!' },
  {
    file: 'facts/eris.mp3',
    text: 'I live so far from the Sun that bright shiny frost covers me from head to toe like sugar on a cookie! I sparkle brightly out in the chilly edge of our solar system.',
  },
  { file: 'travel/eris.mp3', text: 'Here we go! Flying all the way to Eris!' },

  { file: 'greetings/haumea.mp3', text: 'Welcome! This is Haumea! Shaped just like a spinning egg!' },
  {
    file: 'facts/haumea.mp3',
    text: 'I twirl around so super duper fast that I stretched into a smooth spinning egg shape! Even though I am tiny, I wear a delicate frosty ring all around my middle.',
  },
  { file: 'travel/haumea.mp3', text: 'Here we go! Flying all the way to Haumea!' },

  // Moons (14)
  { file: 'greetings/moon.mp3', text: 'Welcome! This is the Moon! Smiling down at Earth every night!' },
  {
    file: 'facts/moon.mp3',
    text: 'Real astronauts blasted off in rockets and bounced playfully right across my dusty grey craters! Because my pull is gentle, jumping on me feels like bouncing on a giant trampoline.',
  },
  { file: 'travel/moon.mp3', text: 'Off we go to the Moon!' },

  { file: 'greetings/phobos.mp3', text: 'Welcome! This is Phobos! A bumpy little potato moon!' },
  {
    file: 'facts/phobos.mp3',
    text: 'I am bumpy and lumpy like a space potato and I zoom around Mars super close! I fly so fast that I rise and set three whole times in a single Martian day.',
  },
  { file: 'travel/phobos.mp3', text: 'Off we go to Phobos!' },

  { file: 'greetings/deimos.mp3', text: "Welcome! This is Deimos! Mars's tiniest, shy little moon!" },
  {
    file: 'facts/deimos.mp3',
    text: 'I am a tiny, smooth little moon covered in soft dusty craters! I drift farther away from Mars than my bumpy buddy Phobos, shining like a bright little star in the Martian sky.',
  },
  { file: 'travel/deimos.mp3', text: 'Off we go to Deimos!' },

  { file: 'greetings/io.mp3', text: 'Welcome! This is Io! Looking just like a cheesy volcano pizza!' },
  {
    file: 'facts/io.mp3',
    text: 'I look just like a giant cheesy pizza with bright yellow, orange, and red spots! Hundreds of bubbly volcanoes puff warm lava fountains right up into my space sky.',
  },
  { file: 'travel/io.mp3', text: 'Off we go to Io!' },

  { file: 'greetings/europa.mp3', text: 'Welcome! This is Europa! A splashy ocean hides under the ice!' },
  {
    file: 'facts/europa.mp3',
    text: 'Reddish criss-cross lines draw cool patterns across my shiny icy shell! Scientists think a huge, deep, splashy ocean of salty water hides safely right underneath my frozen crust.',
  },
  { file: 'travel/europa.mp3', text: 'Off we go to Europa!' },

  { file: 'greetings/ganymede.mp3', text: 'Welcome! This is Ganymede! The biggest moon of all!' },
  {
    file: 'facts/ganymede.mp3',
    text: 'I am the biggest moon in the whole solar system — even bigger than planet Mercury! I have smooth swirling grooves, bumpy craters, and even my very own invisible magnetic shield.',
  },
  { file: 'travel/ganymede.mp3', text: 'Off we go to Ganymede!' },

  { file: 'greetings/callisto.mp3', text: 'Welcome! This is Callisto! Freckles that sparkle like tiny stars!' },
  {
    file: 'facts/callisto.mp3',
    text: 'I have more sparkling crater freckles than almost anywhere else in space! Every time a tiny space rock bumped me long ago, it splashed bright shiny ice right onto my surface.',
  },
  { file: 'travel/callisto.mp3', text: 'Off we go to Callisto!' },

  { file: 'greetings/titan.mp3', text: 'Welcome! This is Titan! Hiding inside fuzzy orange clouds!' },
  {
    file: 'facts/titan.mp3',
    text: 'I am wrapped in thick fuzzy orange clouds, just like a giant peach! Underneath my golden haze, chilly rain falls slowly into shimmering lakes and gentle splashy rivers.',
  },
  { file: 'travel/titan.mp3', text: 'Off we go to Titan!' },

  { file: 'greetings/enceladus.mp3', text: 'Welcome! This is Enceladus! Sneezing sparkly ice snow into space!' },
  {
    file: 'facts/enceladus.mp3',
    text: "Achoo! I shoot giant sparkly fountains of icy snow straight out into space! That falling space snow helps keep Saturn's pretty outer ring bright and shiny.",
  },
  { file: 'travel/enceladus.mp3', text: 'Off we go to Enceladus!' },

  { file: 'greetings/mimas.mp3', text: 'Welcome! This is Mimas! Look at that giant round smile crater!' },
  {
    file: 'facts/mimas.mp3',
    text: 'I am a tiny icy ball with one gigantic round crater that makes me look super funny! Even though I am mostly made of frozen water ice, I circle Saturn happily every single day.',
  },
  { file: 'travel/mimas.mp3', text: 'Off we go to Mimas!' },

  { file: 'greetings/miranda.mp3', text: 'Welcome! This is Miranda! Looking like a fun bumpy puzzle!' },
  {
    file: 'facts/miranda.mp3',
    text: 'I look like someone pieced together a giant icy puzzle with curvy canyons and super tall cliffs! If you jumped off my tallest cliff, you would float gently down like a feather.',
  },
  { file: 'travel/miranda.mp3', text: 'Off we go to Miranda!' },

  { file: 'greetings/titania.mp3', text: "Welcome! This is Titania! Uranus's biggest icy friend!" },
  {
    file: 'facts/titania.mp3',
    text: 'I am the biggest moon orbiting sideways Uranus! Deep snowy valleys and winding ice canyons wrap all around me alongside lots of cozy little round craters.',
  },
  { file: 'travel/titania.mp3', text: 'Off we go to Titania!' },

  { file: 'greetings/triton.mp3', text: "Welcome! This is Triton! Orbiting backwards because I'm silly!" },
  {
    file: 'facts/triton.mp3',
    text: 'My bumpy pinkish ice looks just like the skin of a sweet cantaloupe melon! I am extra silly because I zoom backwards around Neptune compared to almost every other big moon.',
  },
  { file: 'travel/triton.mp3', text: 'Off we go to Triton!' },

  { file: 'greetings/proteus.mp3', text: 'Welcome! This is Proteus! Bumpy, dark, and super cozy!' },
  {
    file: 'facts/proteus.mp3',
    text: 'I am shaped almost like a chunky square space pillow instead of a smooth ball! Because I am dark and dusty, I love playing hide-and-seek near chilly blue Neptune.',
  },
  { file: 'travel/proteus.mp3', text: 'Off we go to Proteus!' },

  // Galaxies (2)
  {
    file: 'greetings/milky_way.mp3',
    text: 'Welcome to the Milky Way! This gigantic swirling galaxy is our home!',
  },
  {
    file: 'facts/milky_way.mp3',
    text: 'The Milky Way is a gigantic spinning pinwheel made of hundreds of billions of twinkling stars! Our Sun, Earth, and every single planet in our solar system live snugly inside one of its glowing spiral arms.',
  },
  {
    file: 'travel/milky_way.mp3',
    text: 'Hold on tight! We are blasting out to the Milky Way!',
  },

  {
    file: 'greetings/andromeda.mp3',
    text: 'Welcome to Andromeda! The biggest sparkling neighbor galaxy next door!',
  },
  {
    file: 'facts/andromeda.mp3',
    text: 'Andromeda is our giant next-door neighbor galaxy with around a trillion shimmering stars! Even though it looks like a tiny soft puff in the night sky, it is wider than the Milky Way and slowly dancing our way.',
  },
  {
    file: 'travel/andromeda.mp3',
    text: 'Hold on tight! Flying all the way to Andromeda galaxy!',
  },
];

const selectedClips = CLIPS.filter((c) => {
  if (FACTS_ONLY) return c.file.startsWith('facts/');
  if (GALAXIES_ONLY) return c.file.includes('milky_way') || c.file.includes('andromeda');
  return true;
});

const totalChars = selectedClips.reduce((acc, c) => acc + c.text.length, 0);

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
    `Tiny Astronauts ElevenLabs generator — ${selectedClips.length} clips, ${totalChars.toLocaleString()} total characters`
  );
  console.log(`Voice ID: ${VOICE_ID} | Model: ${MODEL_ID} | Out: public/audio/`);

  if (DRY_RUN) {
    console.log('\n[DRY RUN] Would process:');
    for (const c of selectedClips) {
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

  for (let i = 0; i < selectedClips.length; i++) {
    const clip = selectedClips[i];
    const destPath = path.join(OUT_DIR, clip.file);

    if (!FORCE && fs.existsSync(destPath)) {
      skipped++;
      continue;
    }

    process.stdout.write(`[${i + 1}/${selectedClips.length}] ${clip.file} ... `);
    const bytes = await synthesizeClip(clip);
    created++;
    console.log(`OK (${Math.round(bytes / 1024)} KB)`);

    await new Promise((r) => setTimeout(r, 120));
  }

  console.log(`\nDone! Created ${created} MP3s, skipped ${skipped} existing.`);
}

main().catch((err) => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});
