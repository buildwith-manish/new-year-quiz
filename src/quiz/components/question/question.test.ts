import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {pillPlan, timerMath} from './timerMath';
import {REVEAL_DEFAULTS, eliminationSec, expandStartSec, optionStatesAt, revealEndSec} from './reveal';
import {revealBeats} from './ClueReveal';

describe('timerMath', () => {
  it('is idle before the start and finished at the end', () => {
    expect(timerMath(0.5, 1, 5).started).toBe(false);
    const end = timerMath(6, 1, 5);
    expect(end.ended).toBe(true);
    expect(end.seconds).toBe(0);
    expect(end.fill).toBe(1);
  });
  it('counts whole seconds down, rounded up', () => {
    expect(timerMath(1, 1, 5).seconds).toBe(5);
    expect(timerMath(1.01, 1, 5).seconds).toBe(5);
    expect(timerMath(5.99, 1, 5).seconds).toBe(1);
    expect(timerMath(3, 1, 5).seconds).toBe(3);
  });
  it('opens the urgent window `urgentSec` before the end and pulses once per second', () => {
    expect(timerMath(2.9, 1, 5, 3).urgent).toBe(false);
    expect(timerMath(3, 1, 5, 3).urgent).toBe(true);
    expect(timerMath(3, 1, 5, 3).pulse).toBe(1);
    expect(timerMath(3.4, 1, 5, 3).pulse).toBe(0);
    expect(timerMath(4, 1, 5, 3).pulse).toBe(1);
    expect(timerMath(6, 1, 5, 3).pulse).toBe(0);
  });
  it('is a pure function of its arguments', () => {
    expect(timerMath(2.37, 1, 5)).toEqual(timerMath(2.37, 1, 5));
  });
});

describe('pillPlan', () => {
  it('fills one segment per step and flashes when full', () => {
    const p = pillPlan(2, 6, 6);
    expect(p.fills).toEqual([2, 3, 4, 5, 6, 7]);
    expect(p.full).toBe(8);
    expect(p.morph.from).toBeCloseTo(8 + 9 / 30);
  });
  it('rejects impossible plans', () => {
    expect(() => pillPlan(0, 5, 0)).toThrow();
    expect(() => pillPlan(0, 5, 13)).toThrow();
    expect(() => pillPlan(0, 0, 3)).toThrow();
    expect(() => pillPlan(0, 5, 5, 4)).toThrow();
  });
});

describe('reveal', () => {
  const tm = REVEAL_DEFAULTS;
  it('matches the gta6 beats (seconds)', () => {
    expect(eliminationSec('full')).toBeCloseTo(0.6);
    expect(eliminationSec('fast')).toBeCloseTo(0.5);
    expect(expandStartSec('full')).toBeCloseTo(0.9);
    expect(expandStartSec('fast')).toBeCloseTo(0.9);
    expect(revealEndSec('full')).toBeCloseTo(1.3);
  });
  it('holds everything still during the hold', () => {
    for (const s of optionStatesAt(4, 2, tm.holdSec - 0.01, 'full')) {
      expect(s.phase).toBe('hold');
      expect(s.elim).toBe(0);
      expect(s.highlight).toBe(0);
    }
  });
  it('greys wrong options one by one in full mode and ends with only the answer lit', () => {
    const mid = optionStatesAt(4, 2, tm.holdSec + tm.gapSec + 0.01, 'full');
    expect(mid[0].elim).toBeGreaterThan(mid[1].elim);
    expect(mid[3].elim).toBe(0);
    const end = optionStatesAt(4, 2, 5, 'full');
    expect(end.map((s) => s.phase)).toEqual(['eliminated', 'eliminated', 'correct', 'eliminated']);
    expect(end[2].highlight).toBe(1);
    expect(end[2].scale).toBeGreaterThan(1);
  });
  it('fades wrong options together in fast mode', () => {
    const s = optionStatesAt(4, 0, tm.holdSec + 0.25, 'fast');
    expect(s[1].elim).toBeCloseTo(s[2].elim);
    expect(s[1].elim).toBeGreaterThan(0);
  });
  it('handles any option count and rejects a bad answer index', () => {
    expect(optionStatesAt(3, 1, 5, 'full').filter((s) => s.phase === 'correct')).toHaveLength(1);
    expect(() => optionStatesAt(4, 4, 0, 'full')).toThrow();
  });
  it('places clue-reveal beats after the flash and the pause', () => {
    const b = revealBeats(10, 1);
    expect(b.morph.from).toBeCloseTo(10 + 9 / 30 + 1);
    expect(b.chime).toBeGreaterThan(b.morph.from);
    expect(b.pulse).toBeGreaterThan(b.chime);
    expect(b.end).toBeGreaterThan(b.pulse);
  });
});

describe('source rules', () => {
  const dir = __dirname;
  const files = readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts'));
  const src = (f: string) => readFileSync(join(dir, f), 'utf8');
  it('has no randomness or wall clock', () => {
    for (const f of files) expect(src(f), f).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
  });
  it('has no hex colours: every colour comes from the theme, a level or a prop', () => {
    for (const f of files) expect(src(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
  it('imports only from the kit, the theme, the engine and itself', () => {
    for (const f of files) {
      for (const m of src(f).matchAll(/from '(\.\.?\/[^']+)'/g)) {
        const p = m[1];
        if (p.startsWith('./')) continue;
        expect(p, `${f} imports ${p}`).toMatch(/^\.\.\/\.\.\/\.\.\/kit\/|^\.\.\/\.\.\/theme|^\.\.\/\.\.\/engine/);
      }
    }
  });
  it('never reads Apple fonts or logos by name', () => {
    for (const f of files) expect(src(f), f).not.toMatch(/SF Pro|San Francisco|Apple Color Emoji|apple-system/i);
  });
});
