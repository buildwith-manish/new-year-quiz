import fs from 'node:fs';
import path from 'node:path';

/**
 * Enforces the quiz kit layer architecture:
 *   0: src/kit
 *   1: src/quiz/theme
 *   2: src/quiz/engine
 *   3: src/quiz/{components,screens,sound,bonus,captions,thumbs,seasons}
 *   4: src/quiz/formats/_shared (the shared player: shared code for every format)
 *   5: src/quiz/formats/<name> (and formats never import each other, nor the shared player the other way)
 */
const ROOT = path.resolve('src');

const layerOf = (relPath: string): {layer: number; format?: string} | null => {
  const norm = relPath.replace(/\\/g, '/');
  if (norm.startsWith('kit/')) return {layer: 0};
  if (norm.startsWith('quiz/theme/')) return {layer: 1};
  if (norm.startsWith('quiz/engine/')) return {layer: 2};
  if (/^quiz\/(components|screens|sound|bonus|captions|thumbs|seasons)\//.test(norm)) return {layer: 3};
  const m = norm.match(/^quiz\/formats\/([^/]+)\//);
  if (m) return m[1] === '_shared' ? {layer: 4} : {layer: 5, format: m[1]};
  return null;
};

const walk = (dir: string): string[] => {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
};

const IMPORT_RE = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
const errors: string[] = [];

/** The file a relative import points at: the path itself, or its `index.ts`. */
const resolveImport = (fromFile: string, specifier: string): string | null => {
  const base = path.resolve(path.dirname(fromFile), specifier);
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return base;
  for (const ext of ['.ts', '.tsx']) {
    if (fs.existsSync(base + ext)) return base + ext;
  }
  for (const ext of ['.ts', '.tsx']) {
    const indexFile = path.join(base, `index${ext}`);
    if (fs.existsSync(indexFile)) return indexFile;
  }
  return null;
};

for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const srcInfo = layerOf(rel);
  if (!srcInfo) continue;

  const text = fs.readFileSync(file, 'utf8');
  let match: RegExpExecArray | null;
  while ((match = IMPORT_RE.exec(text)) !== null) {
    const targetFull = resolveImport(file, match[1]);
    if (!targetFull) continue;
    const targetRel = path.relative(ROOT, targetFull).replace(/\\/g, '/');
    const dstInfo = layerOf(targetRel);
    if (!dstInfo) continue;

    if (dstInfo.layer > srcInfo.layer) {
      errors.push(`${rel} (layer ${srcInfo.layer}) imports ${targetRel} (layer ${dstInfo.layer})`);
    }
    if (srcInfo.layer === 5 && dstInfo.layer === 5 && srcInfo.format !== dstInfo.format) {
      errors.push(`Format ${srcInfo.format} (${rel}) imports format ${dstInfo.format} (${targetRel})`);
    }
  }
}

if (errors.length > 0) {
  console.error('Layer import violations:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log('check_no_legacy_imports: OK (0 layer violations)');
