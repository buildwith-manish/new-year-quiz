import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';

const walk = (dir: string): string[] => readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const sources = (dir: string) => walk(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts') && !f.endsWith('.test.tsx'));
const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const DIR = join(__dirname); // src/quiz/sound

describe('src/quiz/sound source rules', () => {
  it('is pure: no Math.random, no wall clock', () => {
    for (const f of sources(DIR)) {
      expect(code(f), f).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
    }
  });

  it('does not import forbidden kit areas, same-level siblings, formats or thumbnail', () => {
    const bad = /from '[^']*\/(kit\/(map|charts|scenes|data|device|hero3d|host|photos)|quiz\/(screens|components|bonus|formats))(\/|')/;
    for (const f of sources(DIR)) {
      expect(code(f), f).not.toMatch(bad);
      expect(code(f), f).not.toMatch(/from '(\.\.\/)+(screens|components|bonus|formats)(\/|')/);
      expect(code(f), f).not.toMatch(/from '[^']*thumbnail/);
    }
  });

  it('imports only kit, engine, itself, react and remotion', () => {
    for (const f of sources(DIR)) {
      for (const m of code(f).matchAll(/from ['"]([^'"]+)['"]/g)) {
        expect(m[1], `${f} imports ${m[1]}`).toMatch(/^react$|^remotion$|^\.\/|^(\.\.\/)+(kit|engine)(\/|$)/);
      }
    }
  });
});
