import {describe, expect, it} from 'vitest';
import {badgeMotion, dotGroups, equalParts, pointsPillMath, presence, ringFills} from './index';

describe('hud math', () => {
  it('fills rings in sequence', () => {
    expect(ringFills(15, equalParts(30, 3))).toEqual([1, 0.5, 0]);
    expect(ringFills(30, equalParts(30, 3))).toEqual([1, 1, 1]);
    expect(ringFills(5, [0, 10])).toEqual([0, 0.5]);
  });
  it('groups dots by colour', () => {
    const c = (i: number) => (i < 3 ? 'a' : i < 5 ? 'b' : 'a');
    expect(dotGroups(7, c)).toEqual([{start: 0, length: 3}, {start: 3, length: 2}, {start: 5, length: 2}]);
  });
  it('tracks the points pill slot, fill and last-slot pulse', () => {
    const starts = [0, 2, 4];
    expect(pointsPillMath(-1, starts, 6, 1, 0.5).live).toBe(false);
    expect(pointsPillMath(6, starts, 6, 1, 0.5).live).toBe(false);
    const mid = pointsPillMath(3, starts, 6, 1, 0.5);
    expect(mid.idx).toBe(1);
    expect(mid.fill).toBeCloseTo(0.5);
    expect(mid.pulse).toBe(0);
    expect(pointsPillMath(4.6, starts, 6, 1, 0.5).pulse).toBeGreaterThan(0);
  });
  it('presence is 0 outside the window and settles to 1', () => {
    expect(presence(0.9, 1, 3, 0.3)).toBe(0);
    expect(presence(4, 1, 3, 0.3)).toBe(0);
    expect(presence(2.5, 1, 3, 0.3)).toBeGreaterThan(0.99);
  });
  it('badge enters logo first, then words in order, and is deterministic', () => {
    const a = badgeMotion(0.5, 0);
    expect(a.logo.opacity).toBeGreaterThan(0);
    expect(a.words[0].opacity).toBe(0);
    const b = badgeMotion(1.05, 0);
    expect(b.words[0].opacity).toBeGreaterThan(b.words[1].opacity);
    const done = badgeMotion(5, 0);
    expect(done.words.every((w) => w.opacity === 1 && Math.abs(w.offset) < 1e-3)).toBe(true);
    expect(badgeMotion(1.05, 0)).toEqual(b);
  });
});
