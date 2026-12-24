/**
 * Render smoke check: renders stills at several points of every segment kind (per level and bonus type) for every
 * composition found in `src/**\/register.tsx`, and fails on any error thrown while rendering.
 *
 *   npm run check:render                      all compositions
 *   npm run check:render -- --only Format-    only ids containing the text
 *   npm run check:render -- --sheets out/sheets   also write one contact sheet per composition
 *   CHROMIUM_PATH=/path/to/chrome             use this browser instead of Remotion's own
 */
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';
import {PNG} from 'pngjs';
import {bonusRegistryFrom, buildTimeline, parseFormatManifest, type Episode, type Registry, type BonusTypeManifest} from '../../src/quiz/engine';

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const only = opt('--only');
const sheetsDir = opt('--sheets');
const POINTS = [0.15, 0.5, 0.9];
const FALLBACK_POINTS = [0, 0.2, 0.4, 0.6, 0.8, 0.99];

const bonusTypes = (): Registry<BonusTypeManifest> => {
  const root = path.resolve('src/quiz/bonus');
  const keys = fs.existsSync(root) ? fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'bonus.json'))).map((d) => `./${d}/bonus.json`) : [];
  const ctx = Object.assign((k: string) => JSON.parse(fs.readFileSync(path.join(root, k), 'utf8')), {keys: () => keys});
  return bonusRegistryFrom(ctx as never);
};

type Pick = {frame: number; label: string};

/** Frames to render for a composition: points of every (segment kind, level, bonus type) when it plays an episode. */
const pickFrames = (props: Record<string, unknown>, duration: number): Pick[] => {
  const episode = props.episode as Episode | undefined;
  if (episode && typeof episode === 'object' && Array.isArray(episode.questions) && typeof episode.format === 'string') {
    const formatFile = path.resolve('src/quiz/formats', episode.format, 'format.json');
    const format = fs.existsSync(formatFile) ? parseFormatManifest(JSON.parse(fs.readFileSync(formatFile, 'utf8')), formatFile, episode.format) : undefined;
    const tl = buildTimeline(episode, {format, bonusTypes: bonusTypes()});
    const seen = new Set<string>();
    const out: Pick[] = [];
    for (const s of tl.segments) {
      const lvl = 'level' in s ? s.level.id : '';
      const key = `${s.kind}|${lvl}|${s.kind === 'bonus' ? s.bonus.type : ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      for (const p of POINTS) out.push({frame: Math.min(duration - 1, s.from + Math.floor((s.to - s.from) * p)), label: `${s.kind}${lvl ? ':' + lvl : ''}${s.kind === 'bonus' ? ':' + s.bonus.type : ''}@${p}`});
    }
    return out;
  }
  if (duration <= 1) return [{frame: 0, label: 'still'}];
  return FALLBACK_POINTS.map((p) => ({frame: Math.min(duration - 1, Math.floor(duration * p)), label: `@${p}`}));
};

const sheet = (files: string[], out: string): void => {
  const cols = 4;
  const cw = 480;
  const ch = 270;
  const rows = Math.ceil(files.length / cols);
  const dst = new PNG({width: cols * cw, height: rows * ch});
  files.forEach((f, i) => {
    const src = PNG.sync.read(fs.readFileSync(f));
    const ox = (i % cols) * cw;
    const oy = Math.floor(i / cols) * ch;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const sx = Math.floor((x * src.width) / cw);
        const sy = Math.floor((y * src.height) / ch);
        const si = (sy * src.width + sx) * 4;
        const di = ((oy + y) * dst.width + ox + x) * 4;
        dst.data[di] = src.data[si];
        dst.data[di + 1] = src.data[si + 1];
        dst.data[di + 2] = src.data[si + 2];
        dst.data[di + 3] = 255;
      }
    }
  });
  fs.writeFileSync(out, PNG.sync.write(dst));
};

const main = async (): Promise<void> => {
  const browserExecutable = process.env.CHROMIUM_PATH || undefined;
  const base = {browserExecutable, chromiumOptions: {gl: 'swangle' as const}, logLevel: 'error' as const};
  const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), onProgress: () => undefined});
  const comps = (await getCompositions(serveUrl, base)).filter((c) => !only || c.id.includes(only));
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'smoke-'));
  const failures: string[] = [];
  let stills = 0;
  for (const comp of comps) {
    const picks = pickFrames(comp.defaultProps as Record<string, unknown>, comp.durationInFrames);
    const files: string[] = [];
    const labels: string[] = [];
    for (const p of picks) {
      const file = path.join(tmp, `${comp.id}-${p.frame}.png`);
      try {
        await renderStill({composition: comp, serveUrl, frame: p.frame, output: file, ...base});
        stills++;
        files.push(file);
        labels.push(`${p.label} frame ${p.frame}`);
      } catch (e) {
        failures.push(`${comp.id} ${p.label} frame ${p.frame}: ${String((e as Error).message).split('\n')[0]}`);
      }
    }
    console.log(`${comp.id}: ${files.length}/${picks.length} stills`);
    if (sheetsDir && files.length) {
      fs.mkdirSync(sheetsDir, {recursive: true});
      sheet(files, path.join(sheetsDir, `${comp.id}.png`));
      fs.writeFileSync(path.join(sheetsDir, `${comp.id}.txt`), labels.map((l, i) => `${i + 1}. ${l}`).join('\n') + '\n');
    }
  }
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log(`${stills} stills rendered across ${comps.length} compositions`);
  if (failures.length) {
    console.error(`render_smoke FAILED (${failures.length}):\n` + failures.map((f) => `  - ${f}`).join('\n'));
    process.exit(1);
  }
  console.log('render_smoke OK');
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
