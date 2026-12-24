import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';

const dir = __dirname;
const files = readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts'));

describe('hud purity and layering', () => {
  it.each(files)('%s has no randomness, clock or later-layer imports', (f) => {
    const src = readFileSync(join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(src).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now|localStorage/);
    expect(src).not.toMatch(/from '\.\.\/(\.\.\/)?(screens|sound|bonus|formats|engine)|from '\.\.\/\.\.\/formats|thumbnail/);
  });
});
