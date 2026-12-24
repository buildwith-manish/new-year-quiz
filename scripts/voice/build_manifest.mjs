#!/usr/bin/env node
/**
 * Build the VoiceManifest (src/quiz/sound/types.ts) of one episode: clip id -> {file, sec}.
 * Generalises nfl-quiz scripts/build_nfl_audio_map.ts (which mapped a lines.csv onto one format's cards): the episode
 * already lists its clips by slot, so this only checks that every one exists, measures it with ffprobe and compares it to
 * the length the episode declares. This is where a missing or wrong clip is a hard, named failure (the render itself
 * skips a clip that is not in the manifest, so a half-recorded episode still renders).
 *
 *   node --import tsx scripts/voice/build_manifest.mjs <episode.json> --clips <dir> --out <manifest.json>
 *        [--public public] [--tolerance 0.02] [--allow-missing] [--allow-extra]
 *
 * --clips      folder of mastered clips, <id>.wav or <id>.mp3
 * --out        manifest to write (a format loads it and passes it to <SoundLayer manifest>)
 * --public     the folder `staticFile()` resolves against; `file` is the clip's path relative to it. The clips must live inside it.
 * --tolerance  allowed |measured - declared| in seconds (default 0.02: one frame at 60 fps is 0.0167)
 * Exit 1 (nothing written) when a clip is missing, a length is off, or a file has no clip in the episode, unless allowed.
 * An episode that declares no voice writes an empty manifest {}.
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {clipsOfFile, duplicateProblems} from './episodeVoice.mjs';

const fail = (msg, code = 1) => {
  console.error(`build_manifest: ${msg}`);
  process.exit(code);
};

export const probeSeconds = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'});
  const n = Number.parseFloat((r.stdout ?? '').trim());
  if (!Number.isFinite(n)) throw new Error(`ffprobe could not read ${file}: ${(r.stderr ?? '').trim() || 'no duration'}`);
  return n;
};

/** Pure core, so it can be tested without ffprobe: clips = [{id, sec, slot}], found = {id: {file, sec}} (measured). */
export const buildManifest = (clips, found, {tolerance = 0.02, allowMissing = false, allowExtra = false} = {}) => {
  const problems = [];
  const manifest = {};
  const declared = new Map(clips.map((c) => [c.id, c]));
  for (const c of declared.values()) {
    const f = found[c.id];
    if (!f) {
      if (!allowMissing) problems.push(`${c.id} (${c.slot}): no clip file`);
      continue;
    }
    if (Math.abs(f.sec - c.sec) > tolerance) problems.push(`${c.id} (${c.slot}): clip is ${f.sec.toFixed(3)} s, the episode says ${c.sec.toFixed(3)} s (run measure_clips.py and episodeVoice.mjs --apply)`);
    manifest[c.id] = {file: f.file, sec: Math.round(f.sec * 1000) / 1000};
  }
  if (!allowExtra) for (const id of Object.keys(found)) if (!declared.has(id)) problems.push(`${id}: clip file whose id is not in the episode`);
  return {manifest, problems};
};

const main = async () => {
  const argv = process.argv.slice(2);
  const val = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
  const flags = new Set(['--allow-missing', '--allow-extra']);
  const file = argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1]?.startsWith('--') && !flags.has(argv[i - 1])));
  const clipsDir = val('--clips');
  const out = val('--out');
  if (!file || !clipsDir || !out) fail('usage: build_manifest.mjs <episode.json> --clips <dir> --out <manifest.json> [--public public] [--tolerance 0.02] [--allow-missing] [--allow-extra]', 2);
  if (!fs.existsSync(file)) fail(`no such file: ${file}`, 2);
  if (!fs.statSync(clipsDir, {throwIfNoEntry: false})?.isDirectory()) fail(`no such folder: ${clipsDir}`, 2);
  const publicDir = path.resolve(val('--public', 'public'));
  const rel = path.relative(publicDir, path.resolve(clipsDir));
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail(`${clipsDir} is not inside ${publicDir}: staticFile() could not load it (set --public)`, 2);

  const {clips} = await clipsOfFile(file);
  const dups = duplicateProblems(clips);
  if (dups.length) fail(`conflicting declared lengths:\n  ${dups.join('\n  ')}`);

  const found = {};
  const problems = [];
  for (const name of fs.readdirSync(clipsDir).sort()) {
    const ext = path.extname(name).toLowerCase();
    if (ext !== '.wav' && ext !== '.mp3') continue;
    const id = path.basename(name, ext);
    if (id in found) {
      problems.push(`${id}: two files (wav and mp3)`);
      continue;
    }
    try {
      found[id] = {file: path.posix.join(...path.join(rel, name).split(path.sep)), sec: probeSeconds(path.join(clipsDir, name))};
    } catch (e) {
      problems.push(e.message);
    }
  }
  const built = buildManifest(clips, found, {tolerance: Number(val('--tolerance', 0.02)), allowMissing: argv.includes('--allow-missing'), allowExtra: argv.includes('--allow-extra')});
  problems.push(...built.problems);
  if (problems.length) {
    console.error(`build_manifest: ${problems.length} problem(s), nothing written:`);
    problems.slice(0, 40).forEach((p) => console.error('  ' + p));
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(built.manifest, null, 2) + '\n');
  console.log(`ok: ${Object.keys(built.manifest).length} clip(s), ${Object.values(built.manifest).reduce((s, c) => s + c.sec, 0).toFixed(1)} s -> ${out}`);
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().catch((e) => fail(e?.message ?? String(e)));
}
