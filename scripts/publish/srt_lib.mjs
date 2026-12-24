/** Pure SRT formatting helpers for Node publishing scripts. */
export const formatSrtTime = (sec) => {
  const s = Math.max(0, Number(sec) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(h)}:${p(m)}:${p(r)},${p(ms, 3)}`;
};

export const cuesToSrt = (cues) =>
  cues
    .map((c, i) => `${i + 1}\n${formatSrtTime(c.startSec)} --> ${formatSrtTime(c.endSec)}\n${String(c.text).trim()}\n`)
    .join('\n');
