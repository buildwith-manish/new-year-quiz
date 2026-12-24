/**
 * Deterministic number helpers for the fx components. Same input, same output, on every render and in any frame order.
 * No Math.random, no clock.
 */

/** Integer hash -> [0, 1). */
export const seeded = (n: number): number => {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Hash of several integers -> [0, 1). */
export const seededOf = (...ns: number[]): number => {
  let h = 2166136261;
  for (const n of ns) {
    h ^= (n + 0x9e3779b9) | 0;
    h = Math.imul(h, 16777619);
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};

/** A seeded generator: call it repeatedly for a fixed sequence of [0, 1) numbers (mulberry32). */
export const makeRandom = (seed: number): (() => number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
