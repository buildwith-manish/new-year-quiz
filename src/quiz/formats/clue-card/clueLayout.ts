/** Reference layout metrics (1280x720) for ClueCard scenes. */
export const CLUE_LAYOUT = {
  cardWidth: 820,
  cardRadius: 30,
  headerHeight: 68,
  clueGap: 14,
  cardPaddingX: 32,
  cardPaddingY: 26,
} as const;

export const clueRevealTimes = (count: number, startSec: number, spanSec: number): number[] => {
  if (count <= 0) return [];
  if (count === 1) return [startSec];
  const step = spanSec / count;
  return Array.from({length: count}, (_, i) => startSec + i * step);
};
