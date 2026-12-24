import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {createQuizTheme} from '../../theme';
import {counterValue} from './CounterTick';
import {dateFromText, extractDates, parseDate} from './dateText';
import {defaultSpot} from './MapDropPin';
import {EXTRA_MOTION, extraWindow, presence, snap, pop} from './motion';
import {generateMapArt} from './PlainMap';
import {hash01, initialsOf} from './util';

describe('dateText', () => {
  it('picks the most complete date', () => {
    expect(dateFromText('Out in 2025, trailer on March 14, 2025, done in May 2024')).toBe('March 14, 2025');
    expect(dateFromText('Wrapped in September 2024 after 2023')).toBe('September 2024');
    expect(dateFromText('no date here')).toBeUndefined();
    expect(extractDates('In 1999 and Jan 2001')).toEqual(['1999', 'Jan 2001']);
  });
  it('splits a date into parts', () => {
    expect(parseDate('March 14th, 2025')).toEqual({month: 'March', day: '14', year: '2025'});
    expect(parseDate('Sept 2024')).toEqual({month: 'Sept', day: undefined, year: '2024'});
    expect(parseDate('1998')).toEqual({year: '1998'});
  });
});

describe('counterValue', () => {
  it('steps evenly and clamps', () => {
    expect(counterValue(0, 0, 1, 1, 5)).toBe(1);
    expect(counterValue(0.5, 0, 1, 1, 5)).toBe(3);
    expect(counterValue(0.99, 0, 1, 1, 5)).toBe(5);
    expect(counterValue(9, 0, 1, 1, 5)).toBe(5);
    expect(counterValue(-1, 0, 1, 1, 5)).toBe(1);
  });
  it('counts down', () => {
    expect(counterValue(0, 0, 1, 5, 1)).toBe(5);
    expect(counterValue(2, 0, 1, 5, 1)).toBe(1);
  });
});

describe('helpers are deterministic', () => {
  it('hash01 is stable and in range', () => {
    expect(hash01('a', 1)).toBe(hash01('a', 1));
    expect(hash01('a', 1)).not.toBe(hash01('a', 2));
    for (let i = 0; i < 50; i++) expect(hash01(i)).toBeGreaterThanOrEqual(0), expect(hash01(i)).toBeLessThan(1);
  });
  it('initialsOf', () => {
    expect(initialsOf('Ada Example')).toBe('AE');
    expect(initialsOf('  solo ')).toBe('S');
    expect(initialsOf('')).toBe('');
  });
  it('map art repeats for a seed', () => {
    expect(generateMapArt('x')).toEqual(generateMapArt('x'));
    expect(generateMapArt('x')).not.toEqual(generateMapArt('y'));
  });
  it('default pin spots stay inside the box', () => {
    for (let n = 1; n <= 6; n++) for (let i = 0; i < n; i++) {
      const [x, y] = defaultSpot(i, n);
      expect(x).toBeGreaterThan(0), expect(x).toBeLessThan(1), expect(y).toBeGreaterThan(0), expect(y).toBeLessThan(1);
    }
  });
});

describe('motion', () => {
  it('window is hidden outside [at, at + dur) and presence goes 0 to 1 to 0', () => {
    expect(extraWindow(0.5, 1).visible).toBe(false);
    expect(extraWindow(1, 1, 2).visible).toBe(true);
    expect(extraWindow(3, 1, 2).visible).toBe(false);
    expect(presence(0, 0, 2)).toBe(0);
    expect(presence(1, 0, 2)).toBeGreaterThan(0.99);
    expect(presence(1.999, 0, 2)).toBeLessThan(0.002);
  });
  it('snap never overshoots, pop does a little', () => {
    const ts = Array.from({length: 120}, (_, i) => i / 60);
    expect(Math.max(...ts.map((t) => snap(t, 0)))).toBeLessThanOrEqual(1);
    expect(Math.max(...ts.map((t) => pop(t, 0)))).toBeGreaterThan(1);
    expect(Math.max(...ts.map((t) => pop(t, 0)))).toBeLessThan(1.3);
    expect(EXTRA_MOTION.defaultSeconds).toBeGreaterThan(EXTRA_MOTION.outSeconds);
  });
});

describe('extras source rules', () => {
  const files = readdirSync(__dirname).filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'));
  it('has no randomness, wall clock, hard-coded hex colours or banned fonts', () => {
    for (const f of files) {
      const src = readFileSync(join(__dirname, f), 'utf8');
      expect(src, f).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
      expect(src, f).not.toMatch(/SF Pro|-apple-system|San Francisco/);
      // `#FFFFFF` is the white of the map ground lines; the 8-digit-style `${tint}33` alpha suffix is not a literal colour.
      const hex = (src.match(/#[0-9a-fA-F]{6}\b/g) ?? []).filter((h) => h.toUpperCase() !== '#FFFFFF');
      expect(hex, f).toEqual([]);
    }
  });
  it('builds a theme for every extra to read', () => {
    expect(createQuizTheme({variant: 'base', canvas: 'landscape'}).quiz.color.orange).toBeTruthy();
  });
});
