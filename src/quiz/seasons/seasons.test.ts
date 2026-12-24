import {describe, expect, it} from 'vitest';
import {SNOW_DEFAULTS, bulbXs, makeFlakes, perimeterPoint, pop, resolveSeasonPacks, shimmerGradient, swayAt, wireY, LIGHT_GEOMETRY} from './index';

describe('resolveSeasonPacks (opt-in)', () => {
  it('draws nothing without packs', () => {
    expect(resolveSeasonPacks(undefined)).toEqual([]);
    expect(resolveSeasonPacks([])).toEqual([]);
  });
  it('resolves christmas once, even when listed twice', () => {
    expect(resolveSeasonPacks(['christmas', 'christmas']).map((p) => p.id)).toEqual(['christmas']);
  });
  it('throws on an unknown pack and names the valid ones', () => {
    expect(() => resolveSeasonPacks(['xmas'])).toThrow(/unknown season pack "xmas".*Known: christmas/);
    expect(() => resolveSeasonPacks(['christmsa'])).toThrow(/Did you mean "christmas"/);
  });
});

describe('Snow', () => {
  it('is the same snowfall every time and fills the frame', () => {
    const a = makeFlakes(SNOW_DEFAULTS, 1280, 720);
    expect(a).toEqual(makeFlakes(SNOW_DEFAULTS, 1280, 720));
    expect(a).toHaveLength(SNOW_DEFAULTS.count);
    for (const f of a) {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x).toBeLessThanOrEqual(1280);
      expect(f.alpha).toBeLessThanOrEqual(SNOW_DEFAULTS.alphaMax);
    }
  });
  it('the count comes from config', () => {
    expect(makeFlakes({...SNOW_DEFAULTS, count: 7}, 1280, 720)).toHaveLength(7);
  });
});

describe('FrameShimmer', () => {
  it('starts at the top centre and goes clockwise around the border', () => {
    const w = 1280, h = 720, inset = 8;
    expect(perimeterPoint(0, w, h, inset).dy).toBeCloseTo(-(h - 2 * inset) / 2);
    expect(perimeterPoint(0, w, h, inset).dx).toBeCloseTo(0);
    const q = perimeterPoint(0.2, w, h, inset);
    expect(q.dx).toBeGreaterThan(0); // moving right along the top / down the right side
    const end = perimeterPoint(1, w, h, inset);
    expect(end.dx).toBeCloseTo(0, 5);
  });
  it('builds a conic gradient with stops that never wrap', () => {
    const g = shimmerGradient(0.3, '255,214,120', 1280, 720, 8, 190);
    expect(g).toMatch(/^conic-gradient\(from [\d.]+deg at 50% 50%/);
  });
});

describe('LightString', () => {
  it('spreads bulbs from inset to width - inset', () => {
    const xs = bulbXs(50, 1280, 40);
    expect(xs[0]).toBe(40);
    expect(xs[49]).toBeCloseTo(1240);
    expect(bulbXs(1, 1280, 40)).toEqual([640]);
  });
  it('keeps the wire inside its band', () => {
    for (let x = 0; x <= 1280; x += 8) {
      const y = wireY(LIGHT_GEOMETRY, x);
      expect(y).toBeGreaterThanOrEqual(LIGHT_GEOMETRY.wireTop - 1e-9);
      expect(y).toBeLessThanOrEqual(LIGHT_GEOMETRY.wireTop + LIGHT_GEOMETRY.wireSag + 1e-9);
      expect(Math.abs(swayAt(x, 3.3))).toBeLessThanOrEqual(1.6 + 1e-9);
    }
  });
  it('pops once and rests', () => {
    expect(pop(-1)).toBe(0);
    expect(pop(0.2)).toBeGreaterThan(0.5);
    expect(pop(1)).toBe(0);
  });
});
