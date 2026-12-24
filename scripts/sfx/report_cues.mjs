#!/usr/bin/env node
/**
 * Sound-cue report for ANY episode file: what plays when, and how far the voice ducks it.
 *
 * Generalises the reporting half of christmas-quiz's scripts/build_xmas_duck.ts (voice/voice overlaps, the gain of every sound
 * effect, every effect that starts with a voice clip or plays over one) off one video's hand-written cue lists, onto the engine:
 * the episode is parsed by the real schema with the on-disk registries, its timeline is built, the timeline's sound cues go through
 * src/quiz/sound's soundCuesToSfx, are resolved by kit/audio's resolveCues (the same seed and limits the EffectsLayer uses), and each
 * cue's gain is measured against the same synthetic voice envelope the EffectsLayer builds from `Timeline.voice`. The baked duck file
 * of the christmas script is not needed (and not written): nothing is generated, nothing is changed.
 *
 *   node --import tsx scripts/sfx/report_cues.mjs <episode.json> [options]
 *
 *   --seed N          variant seed (default 1, EffectsLayer's default)
 *   --fps N           timeline fps (default: the engine's, 60)
 *   --depth DB        SFX duck depth under speech (default 6, the kit's SFX default)
 *   --margin DB       SFX RMS stays this far under the voice while it speaks (default 3)
 *   --no-voice        report without a voice envelope (no ducking, no ceiling)
 *   --formats DIR     format registry folder (default src/quiz/formats)
 *   --bonus DIR       bonus-type registry folder (default src/quiz/bonus)
 *   --json            machine-readable report instead of the text one
 *   --strict          exit 1 when any cue is dropped, any voice clips overlap, or an SFX starts within 0.1 s of a voice clip start
 *
 * Exit: 0 ok, 1 --strict problem or a bad episode, 2 usage/import problem. Needs `tsx` (a dev dependency): the engine is TypeScript.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {loadEngine, registriesFromDisk} from '../voice/episodeVoice.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const fail = (msg, code = 1) => {
  console.error(`report_cues: ${msg}`);
  process.exit(code);
};

const USAGE = 'usage: node --import tsx scripts/sfx/report_cues.mjs <episode.json> [--seed N] [--fps N] [--depth DB] [--margin DB] [--no-voice] [--formats DIR] [--bonus DIR] [--json] [--strict]';

export const parseArgs = (argv) => {
  const o = {file: undefined, seed: 1, fps: undefined, depth: 6, margin: 3, voice: true, formats: undefined, bonus: undefined, json: false, strict: false};
  const num = (flag, v) => {
    const n = Number(v);
    if (v === undefined || !Number.isFinite(n)) fail(`${flag} needs a number\n${USAGE}`, 2);
    return n;
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--seed') o.seed = num(a, argv[++i]);
    else if (a === '--fps') o.fps = num(a, argv[++i]);
    else if (a === '--depth') o.depth = num(a, argv[++i]);
    else if (a === '--margin') o.margin = num(a, argv[++i]);
    else if (a === '--no-voice') o.voice = false;
    else if (a === '--formats') o.formats = path.resolve(argv[++i] ?? fail(`--formats needs a folder\n${USAGE}`, 2));
    else if (a === '--bonus') o.bonus = path.resolve(argv[++i] ?? fail(`--bonus needs a folder\n${USAGE}`, 2));
    else if (a === '--json') o.json = true;
    else if (a === '--strict') o.strict = true;
    else if (a === '-h' || a === '--help') {
      console.log(USAGE);
      process.exit(0);
    } else if (a.startsWith('--')) fail(`unknown option ${a}\n${USAGE}`, 2);
    else if (o.file === undefined) o.file = a;
    else fail(`one episode file only\n${USAGE}`, 2);
  }
  if (!o.file) fail(USAGE, 2);
  return o;
};

const load = async (rel) => {
  try {
    return await import(pathToFileURL(path.join(ROOT, rel)).href);
  } catch (e) {
    return fail(`cannot import ${rel} (${e.message}). Run with: node --import tsx scripts/sfx/report_cues.mjs ...`, 2);
  }
};

const db = (g) => (g > 0 ? 20 * Math.log10(g) : -Infinity);
const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null);
const fmtDb = (x) => (x === null ? '-inf' : x.toFixed(1));

/** Voice clips that overlap in time (frame ranges), as pairs. Pure. */
export const voiceOverlaps = (voice) => {
  const s = [...voice].sort((a, b) => a.from - b.from);
  const out = [];
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length && s[j].from < s[i].to; j++) out.push([s[i], s[j]]);
  return out;
};

/**
 * Report for one built timeline. `audio` is kit/audio, `sound` is src/quiz/sound. Pure: same inputs, same report.
 * Duck gain, final gain and "limited by the voice ceiling" are measured exactly as CueTrack applies them (kit sfxGainAt).
 */
export const buildReport = ({timeline, audio, sound, seed, depth, margin, withVoice}) => {
  const fps = timeline.fps;
  const requested = sound.soundCuesToSfx(timeline.sounds, fps);
  const result = audio.resolveCues(requested, {seed});
  const env = withVoice ? sound.buildVoiceEnvelope(timeline.voice, fps, timeline.totalFrames) : null;
  const mix = {voice: env, duck: {depthDb: depth}, voiceMarginDb: margin};
  const duck = env ? audio.getDuck(env, {depthDb: depth}) : null;
  const STEP = 1 / 50;
  const cues = result.cues.map((c) => {
    const startFrame = Math.round(c.at * fps);
    const start = audio.sfxGainAt(c, c.at, mix);
    let min = start;
    for (let t = c.at; t < c.end; t += STEP) min = Math.min(min, audio.sfxGainAt(c, t, mix));
    // the same cue with the duck but no ceiling would be c.gain * duck; the ceiling shows as final < that
    const duckOnly = duck ? Math.min(1, c.gain * duck.gainAtSeconds(c.at)) : Math.min(1, c.gain);
    const near = timeline.voice.find((v) => Math.abs(v.from - startFrame) <= Math.round(0.1 * fps));
    const over = timeline.voice.find((v) => v.from < startFrame && startFrame < v.to);
    return {
      at: c.at, frame: startFrame, end: c.end, name: c.info.name, pan: c.pan, baseDb: r1(db(c.gain)),
      duckDb: duck ? r1(duck.gainDbAtSeconds(c.at)) : 0, startDb: r1(db(start)), minDb: r1(db(min)),
      limitedByVoice: duck ? start < duckOnly - 1e-6 : false,
      voiceSpeaking: duck ? duck.speakingAtSeconds(c.at) : false,
      startsWithVoice: near ? near.id : null, playsOverVoice: over ? over.id : null,
    };
  });
  const overlaps = voiceOverlaps(timeline.voice).map(([a, b]) => ({a: a.id, b: b.id, frames: Math.min(a.to, b.to) - b.from}));
  const counts = {};
  for (const s of timeline.sounds) counts[s.kind] = (counts[s.kind] ?? 0) + 1;
  return {
    fps, totalFrames: timeline.totalFrames, totalSec: timeline.totalFrames / fps, voiceClips: timeline.voice.length,
    engineCues: timeline.sounds.length, engineCueKinds: counts, requested: requested.length,
    resolved: result.cues.length, dropped: result.dropped.length, cues, droppedCues: result.dropped.map((d) => ({at: d.cue.at, name: d.cue.name, reason: d.reason, detail: d.detail})),
    voiceOverlaps: overlaps,
    options: {seed, depthDb: depth, voiceMarginDb: margin, voice: withVoice},
    table: audio.formatCueTable(result, fps),
    _result: result,
  };
};

/** Text report: the kit's cue table, then the duck samples, then the checks. */
export const formatReport = (r, title) => {
  const lines = [];
  const log = (s = '') => lines.push(s);
  log(`${title}`);
  log(`${r.totalFrames} frames @ ${r.fps} fps = ${r.totalSec.toFixed(2)} s; ${r.voiceClips} voice clips; ${r.engineCues} engine sound cues -> ${r.requested} requested, ${r.resolved} resolved, ${r.dropped} dropped`);
  log(`engine cue kinds: ${Object.entries(r.engineCueKinds).map(([k, n]) => `${k} x${n}`).join(', ') || '(none)'}`);
  log(`options: seed ${r.options.seed}, duck ${r.options.depthDb} dB, voice margin ${r.options.voiceMarginDb} dB, ${r.options.voice ? 'voice envelope on' : 'NO voice envelope'}`);
  log();
  log('== resolved cues (kit/audio formatCueTable) ==');
  log(r.table);
  log();
  log('== duck gain at each SFX cue (dB; base = family gain, duck = envelope at the start, start/min = final gain as CueTrack plays it) ==');
  const pad = (s, n) => String(s).padEnd(n);
  log(`${pad('time s', 9)}${pad('frame', 7)}${pad('sound', 20)}${pad('base', 7)}${pad('duck', 7)}${pad('start', 7)}${pad('min', 7)}notes`);
  log('-'.repeat(86));
  for (const c of r.cues) {
    const notes = [c.voiceSpeaking ? 'under voice' : '', c.limitedByVoice ? 'ceiling' : '', c.startsWithVoice ? `starts with ${c.startsWithVoice}` : '', c.playsOverVoice ? `over ${c.playsOverVoice}` : ''].filter(Boolean).join(', ');
    log(`${pad(c.at.toFixed(3), 9)}${pad(c.frame, 7)}${pad(c.name, 20)}${pad(fmtDb(c.baseDb), 7)}${pad(fmtDb(c.duckDb), 7)}${pad(fmtDb(c.startDb), 7)}${pad(fmtDb(c.minDb), 7)}${notes}`);
  }
  log();
  log('== checks ==');
  const underVoice = r.cues.filter((c) => c.voiceSpeaking).length;
  log(`voice/voice overlaps: ${r.voiceOverlaps.length === 0 ? 'none' : r.voiceOverlaps.map((o) => `${o.a} x ${o.b} (${o.frames} frames)`).join('; ')}`);
  log(`SFX that start within 0.1 s of a voice clip start: ${r.cues.filter((c) => c.startsWithVoice).length}`);
  log(`SFX that start while the voice speaks (ducked): ${underVoice} of ${r.cues.length}`);
  log(`SFX held down by the voice ceiling: ${r.cues.filter((c) => c.limitedByVoice).length}`);
  log(`dropped cues: ${r.dropped}${r.dropped ? '\n' + r.droppedCues.map((d) => `  ${d.at.toFixed(3)} s ${d.name}: ${d.reason} (${d.detail})`).join('\n') : ''}`);
  return lines.join('\n');
};

/** Problems that make --strict fail. */
export const strictProblems = (r) => [
  ...(r.dropped ? [`${r.dropped} cue(s) dropped`] : []),
  ...(r.voiceOverlaps.length ? [`${r.voiceOverlaps.length} voice clip overlap(s)`] : []),
  ...(r.cues.some((c) => c.startsWithVoice) ? [`${r.cues.filter((c) => c.startsWithVoice).length} SFX start within 0.1 s of a voice clip start`] : []),
];

const main = async () => {
  const o = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(o.file)) fail(`no such file: ${o.file}`, 2);
  const engine = await loadEngine();
  const audio = await load('src/kit/audio/index.ts');
  const sound = await load('src/quiz/sound/index.ts');
  const regs = registriesFromDisk(engine, {formats: o.formats, bonus: o.bonus});
  let episode;
  let timeline;
  try {
    episode = engine.parseEpisode(JSON.parse(fs.readFileSync(o.file, 'utf8')), {source: o.file, ...regs});
    timeline = engine.buildTimeline(episode, {format: regs.formats.require(episode.format), bonusTypes: regs.bonusTypes, ...(o.fps ? {fps: o.fps} : {})});
  } catch (e) {
    return fail(e?.message ?? String(e));
  }
  const report = buildReport({timeline, audio, sound, seed: o.seed, depth: o.depth, margin: o.margin, withVoice: o.voice});
  const {_result, ...plain} = report;
  if (o.json) console.log(JSON.stringify({episode: episode.title, format: episode.format, ...plain}, null, 2));
  else console.log(formatReport(report, `${episode.title} (format ${episode.format}) - ${o.file}`));
  if (o.strict) {
    const problems = strictProblems(report);
    if (problems.length) {
      console.error(`report_cues --strict: ${problems.join('; ')}`);
      process.exit(1);
    }
  }
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().catch((e) => fail(e?.message ?? String(e)));
}
