import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {
  EDGE_GLOW_SHADOW_ALPHA,
  EDGE_GLOW_TINT_ALPHA,
  SHAKE_MAX_HZ,
  blobPhases,
  edgeGlowAmount,
  glowBarCount,
  glowBarValue,
  glowLevel,
  lowPowerOpacity,
  makeRandom,
  noiseUri,
  seeded,
  seededOf,
  shakeAt,
  voiceLevelAt,
  DIM_LEVEL,
} from './index';

describe('seeded', () => {
  it('is deterministic and in [0, 1)', () => {
    for (let i = 0; i < 200; i++) {
      const a = seeded(i);
      expect(a).toBe(seeded(i));
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(1);
      const b = seededOf(i, 2, 3);
      expect(b).toBe(seededOf(i, 2, 3));
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(1);
    }
    const r1 = makeRandom(5);
    const r2 = makeRandom(5);
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });
});

describe('EdgeGlow', () => {
  it('builds from 0 to 1 and stays', () => {
    expect(edgeGlowAmount(0.9, 1, 2)).toBe(0);
    expect(edgeGlowAmount(1, 1, 2)).toBe(0);
    expect(edgeGlowAmount(2, 1, 2)).toBeGreaterThan(0);
    expect(edgeGlowAmount(3, 1, 2)).toBe(1);
    expect(edgeGlowAmount(50, 1, 2)).toBe(1);
    expect(edgeGlowAmount(1, 1, 0)).toBe(1);
  });
  it('keeps the photosensitivity caps', () => {
    expect(EDGE_GLOW_SHADOW_ALPHA).toBeLessThanOrEqual(0.25);
    expect(EDGE_GLOW_TINT_ALPHA).toBeLessThanOrEqual(0.12);
  });
});

describe('Shake', () => {
  it('does not move outside its window', () => {
    expect(shakeAt(-0.1, 1, 4, 1, 2.5)).toEqual({dx: 0, dy: 0, rot: 0});
    expect(shakeAt(1, 1, 4, 1, 2.5)).toEqual({dx: 0, dy: 0, rot: 0});
  });
  it('never exceeds its amplitude', () => {
    for (let t = 0; t < 1; t += 1 / 60) {
      const s = shakeAt(t, 1, 4, 7, 2.5);
      expect(Math.abs(s.dx)).toBeLessThanOrEqual(4);
      expect(Math.abs(s.dy)).toBeLessThanOrEqual(2.4 + 1e-9);
    }
  });
  it('clamps the rate to SHAKE_MAX_HZ: a request for 30 Hz moves exactly like 3 Hz', () => {
    expect(shakeAt(0.4, 1, 4, 3, 30)).toEqual(shakeAt(0.4, 1, 4, 3, SHAKE_MAX_HZ));
  });
  it('changes direction at most SHAKE_MAX_HZ times a second', () => {
    let flips = 0;
    let prev = 0;
    const dt = 1 / 600;
    let last = shakeAt(0, 100, 4, 2, 100).dx;
    for (let t = dt; t < 1; t += dt) {
      const x = shakeAt(t, 100, 4, 2, 100).dx;
      const d = Math.sign(x - last);
      if (d !== 0 && prev !== 0 && d !== prev) flips++;
      if (d !== 0) prev = d;
      last = x;
    }
    // a sine at 3 Hz turns around 6 times a second (twice per cycle)
    expect(flips).toBeLessThanOrEqual(SHAKE_MAX_HZ * 2 + 1);
  });
});

describe('LowPowerTint', () => {
  it('fades in and out, and is 0 outside the window', () => {
    expect(lowPowerOpacity(-0.1, 2)).toBe(0);
    expect(lowPowerOpacity(2.1, 2)).toBe(0);
    expect(lowPowerOpacity(0, 2)).toBe(0);
    expect(lowPowerOpacity(1, 2)).toBeCloseTo(0.16);
    expect(lowPowerOpacity(2, 2)).toBeCloseTo(0);
  });
  it('breathes smoothly down to the depth and back', () => {
    expect(lowPowerOpacity(1, 4, 1)).toBeCloseTo(0.16); // top of a breath
    expect(lowPowerOpacity(1.5, 4, 1, 0.5)).toBeCloseTo(0.08); // bottom, half
  });
});

describe('ListeningGlow', () => {
  it('uses 5..7 bars, seeded', () => {
    const seen = new Set<number>();
    for (let s = 0; s < 60; s++) {
      const n = glowBarCount(s);
      expect(n).toBeGreaterThanOrEqual(5);
      expect(n).toBeLessThanOrEqual(7);
      expect(glowBarCount(s)).toBe(n);
      seen.add(n);
    }
    expect(seen.size).toBe(3);
  });
  it('is off before waking and after offAt, and dims to DIM_LEVEL', () => {
    expect(glowLevel(0.9, 1, 4, 6)).toBe(0);
    expect(glowLevel(6, 1, 4, 6)).toBeCloseTo(0);
    expect(glowLevel(3.9, 1, 4, 6)).toBeGreaterThan(0.95);
    expect(glowLevel(5, 1, 4, 6)).toBeCloseTo(DIM_LEVEL, 1);
  });
  it('renders any frame the same in any order', () => {
    const a = [1.3, 2.7, 0.2].map((t) => glowBarValue(9, 2, t, 0.1, false));
    const b = [0.2, 2.7, 1.3].map((t) => glowBarValue(9, 2, t, 0.1, false)).reverse();
    expect(a).toEqual(b);
  });
});

describe('VoiceBars levels', () => {
  const levels = {rate: 10, values: [0, 1, 0.5]};
  it('interpolates and rests outside the clip', () => {
    expect(voiceLevelAt(levels, 0.05)).toBeCloseTo(0.5);
    expect(voiceLevelAt(levels, 0.1)).toBe(1);
    expect(voiceLevelAt(levels, 0.15)).toBeCloseTo(0.75);
    expect(voiceLevelAt(levels, -0.01)).toBe(0);
    expect(voiceLevelAt(levels, 0.3)).toBe(0);
    expect(voiceLevelAt(undefined, 0.1)).toBe(0);
    expect(voiceLevelAt({rate: 0, values: [1]}, 0)).toBe(0);
  });
});

describe('backdrop and grain', () => {
  it('has fixed blob phases', () => {
    expect(blobPhases(2)).toEqual(blobPhases(2));
  });
  it('builds the same grain tile twice', () => {
    expect(noiseUri(3, 256, 0.85)).toBe(noiseUri(3, 256, 0.85));
    expect(noiseUri(3, 256, 0.85)).not.toBe(noiseUri(4, 256, 0.85));
  });
});

/* ---------- source rules ---------- */

const walk = (dir: string): string[] =>
  readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const sources = (dir: string) => walk(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts') && !f.endsWith('.test.tsx'));
const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const DIRS = ['src/quiz/components/fx', 'src/quiz/seasons', 'src/demo/fx'];

describe('source rules', () => {
  it('is pure: no Math.random, no wall clock', () => {
    for (const f of DIRS.flatMap(sources)) {
      const c = code(f);
      expect(c, f).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
    }
  });
  it('does not import forbidden kit areas, later layers or other formats', () => {
    const bad = /from '[^']*\/(kit\/(map|charts|scenes|data|device|hero3d|host|photos)|quiz\/(screens|sound|bonus|formats))(\/|')/;
    for (const f of [...sources('src/quiz/components/fx'), ...sources('src/quiz/seasons')]) {
      expect(code(f), f).not.toMatch(bad);
      expect(code(f), f).not.toMatch(/from '(\.\.\/)+(screens|sound|bonus|formats)(\/|')/);
      expect(code(f), f).not.toMatch(/from '[^']*thumbnail/);
    }
  });
  it('hard-codes no video-specific hex colours in components', () => {
    // neutral white/black are the only literals allowed
    const allowed = new Set(['#FFFFFF', '#000000']);
    for (const f of [...sources('src/quiz/components/fx'), ...sources('src/quiz/seasons')]) {
      for (const m of code(f).match(/#[0-9A-Fa-f]{6}\b/g) ?? []) expect(allowed.has(m.toUpperCase()), `${f} ${m}`).toBe(true);
    }
  });
});
