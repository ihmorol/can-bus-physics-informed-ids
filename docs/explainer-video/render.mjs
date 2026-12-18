// Render tool for the explainer film.
//   node render.mjs script                 → script.md + audio-prompt.md (narration for an outside TTS tool)
//   node render.mjs stills 12 95.5 …       → out/stills/t<sec>.png
//   node render.mjs sheet [S03 S09 …]      → out/sheets/<scene>.jpg, one frame near the end of every beat
//   node render.mjs video [--from s] [--to s] [--workers 3]
//                                          → out/where-should-physics-go.mp4 (audio muxed if audio/S01…S16 all exist)
// Needs: node 18+, ffmpeg/ffprobe on PATH, puppeteer-core + a headless Chrome (override with PUPPETEER_CORE / CHROME_PATH).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { once } from 'node:events';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'out');
const FPS = 24;
const args = process.argv.slice(2), mode = args[0] || 'video';
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const { SCENES, PACE, timeline } = await import(pathToFileURL(path.join(ROOT, 'script.js')));

// ---------- narration audio (optional) ----------
const AUD = {};
for (const s of SCENES) for (const ext of ['wav', 'mp3', 'm4a', 'ogg', 'flac', 'aac']) {
  const f = path.join(ROOT, 'audio', `${s.id}.${ext}`);
  if (fs.existsSync(f)) { AUD[s.id] = f; break; }
}
const haveAll = SCENES.every(s => AUD[s.id]);
const audioDur = {};
if (haveAll) for (const [id, f] of Object.entries(AUD)) audioDur[id] = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.toString().trim();
else if (Object.keys(AUD).length) console.warn(`audio/: ${Object.keys(AUD).length}/${SCENES.length} scene files found; using estimated timing and no sound until all exist.`);

// ---------- script + audio prompt ----------
if (mode === 'script') {
  const say = s => s
    .replace(/X-CANIDS/g, 'X-CAN-IDS').replace(/CANival/g, 'CAN-ival').replace(/CANShield/g, 'CAN-Shield')
    .replace(/\bECUs\b/g, 'E-C-Us').replace(/\bRPM\b/g, 'R-P-M').replace(/\bBiLSTM\b/g, 'Bi-L-S-T-M').replace(/\bLSTM\b/g, 'L-S-T-M')
    .replace(/\bGRU\b/g, 'G-R-U').replace(/\bPIWAD\b/g, 'P-I-W-A-D').replace(/\bDBC\b/g, 'D-B-C').replace(/\bEVAD\b/g, 'E-VAD')
    .replace(/\bF1\b/g, 'F-one').replace(/\bCSE 4531\b/g, 'C-S-E forty-five thirty-one')
    .replace(/\bD([1-5])\b/g, 'D-$1').replace(/\bR([1-5])\b/g, 'R-$1').replace(/commaai/g, 'comma A-I').replace(/opendbc/g, 'open D-B-C');
  const TL = timeline();
  const mm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  let md = `# Narration script: Where Should Physics Go?\n\nGenerated from \`script.js\` (the single source; edit there, then run \`node render.mjs script\`). Estimated length at ${Math.round(PACE.wps * 60)} words a minute: **${mm(TL.at(-1).t0 + TL.at(-1).dur)}**.\n\nMake **one audio file per scene**, named exactly as in each heading (\`S01.mp3\`, \`S02.mp3\`, …), and put them in \`docs/explainer-video/audio/\`. Then run \`node render.mjs video\`: the film re-times every scene to your audio and adds the sound.\n\nThe text below is already spelled for speech (for example "X-CAN-IDS", "D-3"). Paste each block as it is.\n`;
  for (const sc of TL) {
    md += `\n## ${sc.id}${sc.title ? ` · ${sc.title.charAt(0) + sc.title.slice(1).toLowerCase()}` : ''} (≈ ${mm(sc.dur)})\n\n\`\`\`text\n${sc.beats.map(b => say(b.text)).join('\n\n')}\n\`\`\`\n`;
  }
  fs.writeFileSync(path.join(ROOT, 'script.md'), md);
  const VOICE = `Read the following text as the narrator of a calm, clear university explainer video about car cybersecurity research.
Voice: one warm, confident, mid-pitch narrator; neutral international English accent; friendly teacher, not a salesperson.
Pace: steady, about 140 words per minute. Do not rush the numbers.
Pauses: a short pause after every sentence, and a longer pause (about half a second) between paragraphs.
Numbers: read decimals digit by digit ("zero point seven five four", "five hundred eleven point nine seven").
Letters joined by hyphens are spelled out letter by letter ("E-C-U" = E, C, U; "D-3" = "D three"; "R-1" = "R one").
"X-CAN-IDS" is said "ex can I D S". "CAN" is said like the word "can". "CAN-ival" is "can-ival".
"P-I-W-A-D" is spelled out. "CADD" is said "cad". "SAID" is said like the word "said".
"R squared" is said "R squared". "Dörfler" is said "DURF-ler". "Pasqualetti" is said "pas-kwa-LET-ee".
No music, no sound effects, no added words, no intro or outro. Read only the text given.`;
  const prompt = `# Audio prompt (paste into your text-to-speech tool)

Use this as the style or voice instruction, then paste one scene block from \`script.md\` at a time. Save each result as \`S01.mp3\`, \`S02.mp3\`, … (wav or m4a also work) in \`docs/explainer-video/audio/\`.

## Voice instruction

\`\`\`text
${VOICE}
\`\`\`

## Tool notes

- **Google AI Studio (Gemini speech generation)**: paste the voice instruction above the scene text in the prompt box; pick one voice and keep it for every scene (for example *Charon* or *Kore*).
- **ElevenLabs**: choose one narration voice, stability about 50%, similarity about 75%, style 0; paste only the scene text (the instruction is for you, not the box).
- **Any other tool**: keep the same voice and settings for all ${SCENES.length} scenes so the film sounds like one take.

## After you have the files

\`\`\`powershell
cd docs\\explainer-video; node render.mjs video
\`\`\`

The film stretches each scene to the length of its audio file, so the subtitles and animations follow your narration.
`;
  fs.writeFileSync(path.join(ROOT, 'audio-prompt.md'), prompt);
  // one paste for an agent-style tool: all scenes + voice + file names + zip
  const ids = TL.map(s => s.id), last = ids.at(-1);
  const muse = `You are producing the narration audio for a university explainer video (about ${mm(TL.at(-1).t0 + TL.at(-1).dur)} long). Do the whole job in one go and give me one zip file at the end.

TASK
1. Turn each of the ${ids.length} scene texts below into its own spoken audio file. One scene = one file.
2. Name the files exactly ${ids[0]}.mp3, ${ids[1]}.mp3, ... ${last}.mp3, matching the scene label above each text. Capital S, two digits, lowercase .mp3.
3. Put all ${ids.length} files, and nothing else, at the top level of one zip file named narration.zip (no folders inside the zip).
4. Give me narration.zip to download.

RULES FOR EVERY FILE
- Use the same voice and the same settings for all ${ids.length} files, so the whole video sounds like one continuous take.
- Read only the scene text, word for word, from its first word to its last. Do not add titles, scene numbers, greetings, intros, outros, music or sound effects.
- Do not read the "=== S01 START ===" / "=== S01 END ===" markers or the expected lengths; they are only there to separate the scenes.
- Do not merge two scenes into one file, and do not split one scene across files.
- Format: MP3, 44.1 kHz or 48 kHz, at least 128 kbps. At most half a second of silence at the start and end of each file.

VOICE AND PRONUNCIATION
${VOICE}

SCENE TEXTS
${TL.map(s => `
=== ${s.id} START === (file: ${s.id}.mp3, expected length about ${mm(s.dur - PACE.head - PACE.tail)})

${s.beats.map(b => say(b.text)).join('\n\n')}

=== ${s.id} END ===`).join('\n')}

FINAL CHECK BEFORE YOU ZIP
- Exactly ${ids.length} files: ${ids.map(i => i + '.mp3').join(', ')}. None missing, none extra.
- Each file holds only its own scene, complete from the first word to the last.
- Each file's length is roughly its expected length (within about a third either way). If one is far off, regenerate it.
- Then zip them as narration.zip and give it to me.
`;
  fs.writeFileSync(path.join(ROOT, 'muse-prompt.txt'), muse);
  console.log('wrote script.md, audio-prompt.md and muse-prompt.txt');
  process.exit(0);
}

// ---------- browser ----------
const require = createRequire(import.meta.url);
const pp = require(process.env.PUPPETEER_CORE || 'D:/RimonsStudio/.cache/npm/_npx/702923228c2ce1e6/node_modules/puppeteer-core');
const chrome = process.env.CHROME_PATH || (() => {
  const base = path.join(os.homedir(), '.cache', 'puppeteer', 'chrome-headless-shell');
  const v = fs.readdirSync(base).sort().at(-1);
  return path.join(base, v, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
})();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await once(server, 'listening');
const URL0 = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await pp.launch({ executablePath: chrome, headless: 'shell', args: ['--no-sandbox', '--force-color-profile=srgb'] });
async function openPage() {
  const p = await browser.newPage();
  await p.setViewport({ width: 1920, height: 1080 });
  p.on('pageerror', e => console.error('page error:', e.message));
  await p.evaluateOnNewDocument(d => { window.AUDIO_DUR = d; }, audioDur);
  await p.goto(URL0);
  await p.waitForFunction('window.READY === true', { timeout: 60000 });
  return p;
}
const grab = (p, t, type = 'jpeg') => p.evaluate((t, type) => { window.render(t); return document.getElementById('c').toDataURL(`image/${type}`, 0.92).split(',')[1]; }, t, type)
  .then(b => Buffer.from(b, 'base64'));
const run = (cmd, a) => { const r = spawnSync(cmd, a, { stdio: ['ignore', 'ignore', 'pipe'] }); if (r.status) throw new Error(`${cmd} failed: ${r.stderr.toString().slice(-800)}`); };

const page = await openPage();
const DUR = await page.evaluate('window.DUR'), TL = await page.evaluate('window.TL');
fs.mkdirSync(OUT, { recursive: true });

if (mode === 'stills') {
  const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const t of args.slice(1).map(Number)) { const f = path.join(dir, `t${t.toFixed(2)}.png`); fs.writeFileSync(f, await grab(page, t, 'png')); console.log(f); }
} else if (mode === 'sheet') {
  const want = args.slice(1), dir = path.join(OUT, 'sheets'), tmp = path.join(OUT, 'sheets', 'tmp');
  fs.mkdirSync(tmp, { recursive: true });
  for (const sc of TL.filter(s => !want.length || want.includes(s.id))) {
    for (const f of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp, f));
    const ts = sc.beats.map(b => sc.t0 + b.t + b.d * 0.9);
    for (const [i, t] of ts.entries()) fs.writeFileSync(path.join(tmp, `f${String(i).padStart(2, '0')}.jpg`), await grab(page, t));
    const cols = Math.min(3, ts.length), rows = Math.ceil(ts.length / cols);
    const f = path.join(dir, `${sc.id}.jpg`);
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(tmp, 'f%02d.jpg'), '-vf', `scale=640:-1,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', '-q:v', '3', f]);
    console.log(f, ts.map(t => t.toFixed(1)).join(' '));
  }
} else {
  const from = +opt('--from', 0), to = Math.min(+opt('--to', DUR), DUR), nw = +opt('--workers', 3);
  const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS), per = Math.ceil((n1 - n0) / nw);
  const dir = path.join(OUT, 'chunks'); fs.mkdirSync(dir, { recursive: true });
  console.log(`rendering ${((n1 - n0) / FPS).toFixed(1)} s (${n1 - n0} frames) with ${nw} workers; film length ${DUR.toFixed(1)} s${haveAll ? ', with narration' : ', silent'}`);
  const t0 = Date.now(); let done = 0;
  const work = async i => {
    const a = n0 + i * per, b = Math.min(n1, a + per); if (a >= b) return null;
    const p = i ? await openPage() : page, f = path.join(dir, `c${i}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), f], { stdio: ['pipe', 'ignore', 'inherit'] });
    for (let n = a; n < b; n++) {
      if (!ff.stdin.write(await grab(p, n / FPS))) await once(ff.stdin, 'drain');
      if (++done % 480 === 0) { const s = (Date.now() - t0) / 1000; console.log(`${done}/${n1 - n0} frames · ${s.toFixed(0)} s · ~${(s / done * (n1 - n0 - done) / 60).toFixed(1)} min left`); }
    }
    ff.stdin.end(); await once(ff, 'close');
    return f;
  };
  const chunks = (await Promise.all(Array.from({ length: nw }, (_, i) => work(i)))).filter(Boolean);
  const list = path.join(dir, 'list.txt'); fs.writeFileSync(list, chunks.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
  const silent = path.join(OUT, 'video-silent.mp4');
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
  const final = path.join(OUT, from === 0 && to === DUR ? 'where-should-physics-go.mp4' : `part_${from}-${to}.mp4`);
  if (haveAll && from === 0 && to === DUR) {
    const ins = SCENES.flatMap(s => ['-i', AUD[s.id]]);
    const fl = TL.map((s, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(PACE.head * 1000)}:all=1,apad,atrim=0:${s.dur.toFixed(3)}[a${i}]`).join(';')
      + `;${TL.map((_, i) => `[a${i}]`).join('')}concat=n=${TL.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[aout]`;
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, ...ins, '-filter_complex', fl, '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', final]);
  } else fs.copyFileSync(silent, final);
  console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min → ${final}`);
}
await browser.close(); server.close();
