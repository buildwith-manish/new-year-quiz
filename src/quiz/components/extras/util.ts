/** Shared helpers for the extras. Pure functions of their arguments. */
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Deterministic 0..1 from a string or number (and an optional salt). FNV-1a with a final avalanche. */
export const hash01 = (key: string | number, salt = 0): number => {
  const s = `${key}:${salt}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};

/** Up to two initials from a display name: first and last word ("Ada Lovelace Byron" gives "AB"). */
export const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = Array.from(words[0])[0] ?? '';
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '') : '';
  return (first + last).toUpperCase();
};
