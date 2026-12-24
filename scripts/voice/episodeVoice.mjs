#!/usr/bin/env node
/**
 * Voice clips of ANY episode file, read through the real engine schema (so a bad episode fails the same way it would in a render).
 * Replaces the per-format lines.csv + hand-written slot walk of nfl's build_nfl_timings.py / build_nfl_audio_map.ts: the episode
 * already says which clip belongs to which slot, so there is nothing format-specific to walk.
 *
 *   node --import tsx scripts/voice/episodeVoice.mjs <episode.json> [--ids | --json | --table]
 *   node --import tsx scripts/voice/episodeVoice.mjs --apply durations.json <episode.json> [--write]
 *
 * --ids     one clip id per line (what clean_clips.sh reads as IDS_FILE)
 * --json    [{id, sec, slot}]
 * --table   (default) slot, id, declared sec
 * --apply   set every voice clip's `sec` from a {id: seconds} file (measure_clips.py writes one); prints the diff,
 *           and only rewrites the episode file with --write. Nothing else in the file changes.
 * Needs `tsx` (a dev dependency): the engine is TypeScript.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const fail = (msg, code = 1) => {
  console.error(`episodeVoice: ${msg}`);
  process.exit(code);
};

/** Parse with the engine. Fails with a hint when the engine cannot be imported (not run through tsx). */
export const loadEngine = async () => {
  try {
    return await import(pathToFileURL(path.join(ROOT, 'src/quiz/engine/index.ts')).href);
  } catch (e) {
    return fail(`cannot import src/quiz/engine (${e.message}). Run with: node --import tsx scripts/voice/episodeVoice.mjs ...`, 2);
  }
};

/** `require.context` stand-in over a folder: keys `./<name>/<file>.json`, values the parsed JSON (the engine's own tests do the same). */
export const fsContext = (dir, filter) => {
  const keys = fs.existsSync(dir) ? fs.readdirSync(dir).flatMap((n) => (fs.statSync(path.join(dir, n)).isDirectory() ? fs.readdirSync(path.join(dir, n)).map((f) => `./${n}/${f}`) : [])).filter((k) => filter.test(k)) : [];
  const ctx = (id) => JSON.parse(fs.readFileSync(path.join(dir, id), 'utf8'));
  ctx.keys = () => [...keys];
  return ctx;
};

/**
 * Format and bonus-type registries read from <formats>/<n>/format.json and <bonus>/<t>/bonus.json (default: src/quiz/formats and
 * src/quiz/bonus, as a render would see them). Other folders (a test fixture) can be passed to check an episode that targets them.
 */
export const registriesFromDisk = (engine, dirs = {}) => {
  const formats = dirs.formats ?? path.join(ROOT, 'src/quiz/formats');
  const bonus = dirs.bonus ?? path.join(ROOT, 'src/quiz/bonus');
  return {
    formats: engine.formatRegistryFrom(fsContext(formats, /^\.\/[^/]+\/format\.json$/), 'src/quiz/formats'),
    bonusTypes: engine.bonusRegistryFrom(fsContext(bonus, /^\.\/[^/]+\/bonus\.json$/), 'src/quiz/bonus'),
  };
};

/** Every voice clip of a parsed episode, in play order, with the slot it sits in. */
export const collectClips = (ep) => {
  const out = [];
  const add = (slot, clips) => (clips ?? []).forEach((c) => out.push({id: c.id, sec: c.sec, slot}));
  add('hook', ep.voice.hook);
  add('rules', ep.voice.rules);
  for (const [k, v] of Object.entries(ep.voice.levelCards ?? {})) add(`level.${k}`, v);
  ep.questions.forEach((q, i) => {
    const n = `q${i + 1}`;
    add(`${n}.intro`, q.voice.intro);
    add(`${n}.read`, q.voice.read);
    add(`${n}.reveal`, q.voice.reveal);
    add(`${n}.dyk`, q.voice.dyk);
  });
  for (const b of ep.bonus ?? []) for (const [phase, v] of Object.entries(b.voice ?? {})) add(`bonus.${b.id}.${phase}`, v);
  for (const [k, v] of Object.entries(ep.voice.scoreCards ?? {})) add(`score.${k}`, v);
  add('scoreboard', ep.voice.scoreboard);
  add('outro', ep.voice.outro);
  return out;
};

/** Parse an episode file and return its clips. Throws the engine's EpisodeError (all problems at once). */
export const clipsOfFile = async (file) => {
  const engine = await loadEngine();
  const ep = engine.parseEpisode(JSON.parse(fs.readFileSync(file, 'utf8')), {source: file, ...registriesFromDisk(engine)});
  return {episode: ep, clips: collectClips(ep)};
};

/** Duplicate ids are allowed only when the declared `sec` agrees (one recording reused). Returns messages. */
export const duplicateProblems = (clips) => {
  const seen = new Map();
  const out = [];
  for (const c of clips) {
    const prev = seen.get(c.id);
    if (prev && Math.abs(prev.sec - c.sec) > 1e-6) out.push(`clip "${c.id}" is in ${prev.slot} (${prev.sec} s) and ${c.slot} (${c.sec} s)`);
    else if (!prev) seen.set(c.id, c);
  }
  return out;
};

/** Set `sec` on every {id, sec} object that lives under a `voice` key. Returns [newJson, changes]. */
export const applySecs = (json, secs) => {
  const changes = [];
  const walk = (node, inVoice, where) => {
    if (Array.isArray(node)) return node.map((x, i) => walk(x, inVoice, `${where}[${i}]`));
    if (node && typeof node === 'object') {
      if (inVoice && typeof node.id === 'string' && typeof node.sec === 'number' && node.id in secs) {
        const next = Math.round(secs[node.id] * 1000) / 1000;
        if (next !== node.sec) changes.push({id: node.id, where, from: node.sec, to: next});
        return {...node, sec: next};
      }
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, inVoice || k === 'voice', `${where}.${k}`)]));
    }
    return node;
  };
  return [walk(json, false, '$'), changes];
};

const main = async () => {
  const argv = process.argv.slice(2);
  const flag = (n) => argv.includes(n);
  const val = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const file = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--apply')[0];
  if (!file) fail('usage: episodeVoice.mjs <episode.json> [--ids|--json|--table] | --apply durations.json <episode.json> [--write]', 2);
  if (!fs.existsSync(file)) fail(`no such file: ${file}`, 2);
  if (val('--apply')) {
    const secs = JSON.parse(fs.readFileSync(val('--apply'), 'utf8'));
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    const [next, changes] = applySecs(raw, secs);
    for (const c of changes) console.log(`${c.id}: ${c.from} -> ${c.to}   (${c.where})`);
    console.log(`${changes.length} sec field(s) ${flag('--write') ? 'updated' : 'would change (add --write)'}`);
    if (flag('--write') && changes.length) fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
    return;
  }
  const {clips} = await clipsOfFile(file);
  const dups = duplicateProblems(clips);
  if (dups.length) fail(`conflicting declared lengths:\n  ${dups.join('\n  ')}`);
  if (flag('--ids')) console.log([...new Set(clips.map((c) => c.id))].join('\n'));
  else if (flag('--json')) console.log(JSON.stringify(clips, null, 2));
  else {
    for (const c of clips) console.log(`${c.slot.padEnd(22)} ${c.id.padEnd(18)} ${c.sec.toFixed(3)}`);
    console.log(`${clips.length} clip(s), ${new Set(clips.map((c) => c.id)).size} distinct id(s), ${clips.reduce((s, c) => s + c.sec, 0).toFixed(1)} s`);
  }
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().catch((e) => fail(e?.message ?? String(e)));
}
