import type {Episode, Timeline} from '../engine';

export type ChapterEntry = {
  startSec: number;
  timestamp: string;
  title: string;
};

export const formatChapterTime = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${m}:${String(r).padStart(2, '0')}`;
};

/** Generate YouTube chapter markers from any validated Episode + Timeline. */
export const buildChapters = (episode: Episode, timeline: Timeline): ChapterEntry[] => {
  const out: ChapterEntry[] = [{startSec: 0, timestamp: '0:00', title: episode.title}];
  for (const seg of timeline.segments) {
    if (seg.kind === 'levelCard') {
      out.push({startSec: seg.startSec, timestamp: formatChapterTime(seg.startSec), title: seg.level.name});
    } else if (seg.kind === 'bonus') {
      out.push({
        startSec: seg.startSec,
        timestamp: formatChapterTime(seg.startSec),
        title: seg.bonus.title ?? `Bonus: ${seg.bonus.type}`,
      });
    } else if (seg.kind === 'scoreboard') {
      out.push({startSec: seg.startSec, timestamp: formatChapterTime(seg.startSec), title: 'Final Scoreboard'});
    }
  }
  return out;
};

export const formatChaptersText = (chapters: readonly ChapterEntry[]): string =>
  chapters.map((c) => `${c.timestamp} ${c.title}`).join('\n');
