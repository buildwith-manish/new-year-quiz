/** Deterministic font-size fitting for clue lines in 1280x720 reference units. */
export const fitClueFontSize = (text: string, baseSize = 26, minSize = 18, maxChars = 48): number => {
  const len = text.trim().length;
  if (len <= maxChars) return baseSize;
  const ratio = maxChars / len;
  return Math.max(minSize, Math.round(baseSize * Math.sqrt(ratio)));
};
