/**
 * Pure deterministic typing cadence in seconds (ported from search-history:src/search/typing.ts).
 * No Math.random, no wall clock, no React.
 */
const JITTER = 0.35;
const WORD_PAUSE = 0.45;
const PUNCT_PAUSE = 0.9;
const MIN_KEY_GAP_SEC = 0.1;

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const cache = new Map<string, number[]>();

const cumulative = (text: string): number[] => {
  const hit = cache.get(text);
  if (hit) return hit;
  const n = text.length;
  const w: number[] = [];
  for (let i = 0; i < n; i++) {
    let v = 1 + (hash(i * 3.7 + n) * 2 - 1) * JITTER;
    const prev = i > 0 ? text[i - 1] : '';
    if (prev === ' ') v += WORD_PAUSE;
    if (prev === ',' || prev === '.' || prev === '-') v += PUNCT_PAUSE;
    w.push(v);
  }
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const cum = [0];
  for (const v of w) cum.push(cum[cum.length - 1] + (v / total) * n);
  cache.set(text, cum);
  return cum;
};

/** Second at which character k (1-based) appears. Character 1 lands on `startSec`. */
export const charSec = (startSec: number, text: string, k: number, secPerChar: number): number => {
  const cum = cumulative(text);
  const j = Math.max(1, Math.min(text.length, k)) - 1;
  return startSec + cum[j] * secPerChar;
};

/** Total seconds to type `text`. */
export const typingDurationSec = (text: string, secPerChar: number): number => text.length * secPerChar;

/** How many characters of `text` are visible at `t` seconds. */
export const typedCharsAtSec = (t: number, startSec: number, text: string, secPerChar: number): number => {
  if (t < startSec || text.length === 0) return 0;
  const cum = cumulative(text);
  const elapsedSteps = (t - startSec) / Math.max(0.001, secPerChar);
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    if (elapsedSteps >= cum[i]) count = i + 1;
    else break;
  }
  return count;
};

const wordStarts = (text: string): number[] => {
  const out: number[] = [];
  for (let k = 1; k <= text.length; k++) {
    if (text[k - 1] !== ' ' && (k === 1 || text[k - 2] === ' ')) out.push(k);
  }
  return out;
};

/** Timestamps (in seconds) when key-click sounds should fire: one per word, at least 0.1s apart. */
export const typingKeySoundSecs = (startSec: number, text: string, secPerChar: number): number[] => {
  const out: number[] = [];
  for (const k of wordStarts(text)) {
    const s = charSec(startSec, text, k, secPerChar);
    if (out.length === 0 || s - out[out.length - 1] >= MIN_KEY_GAP_SEC) out.push(s);
  }
  return out;
};
