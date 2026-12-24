import type {Part, Range, Segment, Timeline} from '../../engine';

/** A range moved by `by` frames. */
const movedRange = (r: Range, by: number): Range => ({from: r.from - by, to: r.to - by});

/** Every range of a map moved by `by` frames. */
const movedRanges = (ranges: Record<string, Range>, by: number): Record<string, Range> =>
  Object.fromEntries(Object.entries(ranges).map(([id, r]) => [id, movedRange(r, by)]));

/** One segment moved by `by` frames (its phases and end screen move with it). */
const movedSegment = (s: Segment, by: number, fps: number): Segment => {
  const base = {from: s.from - by, to: s.to - by, index: s.index, part: s.part, startSec: s.startSec - by / fps, endSec: s.endSec - by / fps};
  switch (s.kind) {
    case 'hook':
      return {...base, kind: 'hook'};
    case 'rules':
      return {...base, kind: 'rules'};
    case 'levelCard':
      return {...base, kind: 'levelCard', level: s.level};
    case 'question':
      return {
        ...base,
        kind: 'question',
        question: s.question,
        level: s.level,
        phases: {
          intro: movedRange(s.phases.intro, by),
          read: movedRange(s.phases.read, by),
          timer: movedRange(s.phases.timer, by),
          hold: movedRange(s.phases.hold, by),
          reveal: movedRange(s.phases.reveal, by),
          ...(s.phases.dyk ? {dyk: movedRange(s.phases.dyk, by)} : {}),
        },
        timerSec: s.timerSec,
      };
    case 'bonus':
      return {
        ...base,
        kind: 'bonus',
        bonus: s.bonus,
        manifest: s.manifest,
        level: s.level,
        phases: movedRanges(s.phases, by),
        phaseOrder: s.phaseOrder,
        ...(s.timerPhase !== undefined && {timerPhase: s.timerPhase}),
      };
    case 'scoreCard':
      return {...base, kind: 'scoreCard', level: s.level};
    case 'scoreboard':
      return {...base, kind: 'scoreboard'};
    case 'outro':
      return {...base, kind: 'outro', ...(s.endScreen ? {endScreen: movedRange(s.endScreen, by)} : {})};
  }
};

/**
 * A copy of the timeline cut to the frames `[from, to)`, with every frame moved so the slice starts at 0. The parts,
 * the voice cues and the sound cues move with the segments, so a part composition plays exactly its own frames.
 *
 * Segments that only partly fall inside the slice keep their own start: the slice shows the beginning of the first
 * segment and the end of the last one.
 */
export const sliceTimeline = (tl: Timeline, from: number, to: number): Timeline => {
  const start = Math.max(0, Math.min(Math.round(from), tl.totalFrames));
  const end = Math.max(start, Math.min(Math.round(to), tl.totalFrames));
  const by = start;
  const segments = tl.segments.filter((s) => s.to > start && s.from < end).map((s) => movedSegment(s, by, tl.fps));
  const voice = tl.voice.filter((v) => v.to > start && v.from < end).map((v) => ({...v, from: v.from - by, to: v.to - by}));
  const sounds = tl.sounds.filter((c) => c.frame >= start && c.frame < end).map((c) => ({...c, frame: c.frame - by}));
  const parts: Part[] = tl.parts
    .filter((p) => p.to > start && p.from < end)
    .map((p) => ({...p, from: p.from - by, to: p.to - by, frames: p.to - p.from, startSec: p.startSec - by / tl.fps, endSec: p.endSec - by / tl.fps}));
  return {...tl, segments, voice, sounds, parts, totalFrames: end - start, totalSec: (end - start) / tl.fps};
};

/** The timeline of one part (the chunked render workflow). Part 0 is the whole episode. */
export const partTimeline = (tl: Timeline, part: number): Timeline => {
  const index = Math.max(0, Math.min(Math.trunc(part), tl.parts.length - 1));
  const p = tl.parts[index];
  if (!p) return tl;
  return sliceTimeline(tl, p.from, p.to);
};

/**
 * The frame of the episode a part starts at. A part plays the episode from that frame, so anything timed against
 * the episode (the reminder) has to be moved by it.
 */
export const partStart = (tl: Timeline, part: number): number => {
  const index = Math.max(0, Math.min(Math.trunc(part), tl.parts.length - 1));
  return tl.parts[index]?.from ?? 0;
};

/** The timeline of the first `sec` seconds of the episode (a short preview). */
export const previewTimeline = (tl: Timeline, sec: number): Timeline => sliceTimeline(tl, 0, Math.round(sec * tl.fps));
