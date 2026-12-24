import {describe, expect, it} from 'vitest';
import {buildTimeline, parseEpisode, parseFormatManifest, type Segment} from '../../engine';
import {episodeMetadata, partCount, partMetadata, previewMetadata} from './metadata';
import {bonusComponent, BONUS_COMPONENTS} from './bonusCatalogue';
import {planCuts, transitionKind, TRANSITION_SEC} from './transitions';
import {partStart, partTimeline, previewTimeline, sliceTimeline} from './timeline';

const FORMAT = parseFormatManifest({
  name: 'shared-test',
  variant: 'base',
  timings: {introSec: 0.5, readSec: 0.5, timerSec: 2, revealSec: 1, dykSec: 0.5},
  segments: {hook: true, rules: true, levelCards: true, firstLevelCard: true, scoreCards: true, scoreboard: true, outro: true},
  parts: {by: 'level'},
});

const EPISODE = parseEpisode({
  schema: 1,
  format: 'shared-test',
  variant: 'base',
  title: 'Shared Test',
  levels: [
    {id: 'a', name: 'Level A', timerSec: 2},
    {id: 'b', name: 'Level B', timerSec: 2},
  ],
  questions: [
    {id: 'q1', level: 'a', prompt: 'One?', options: ['A', 'B'], answer: 'A'},
    {id: 'q2', level: 'a', prompt: 'Two?', options: ['A', 'B'], answer: 'B'},
    {id: 'q3', level: 'b', prompt: 'Three?', options: ['A', 'B'], answer: 'A'},
  ],
});

describe('shared player: timeline', () => {
  it('builds a timeline with every segment kind of the engine', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const kinds = new Set(tl.segments.map((s: Segment) => s.kind));
    expect(kinds.has('hook')).toBe(true);
    expect(kinds.has('rules')).toBe(true);
    expect(kinds.has('levelCard')).toBe(true);
    expect(kinds.has('question')).toBe(true);
    expect(kinds.has('scoreCard')).toBe(true);
    expect(kinds.has('scoreboard')).toBe(true);
    expect(kinds.has('outro')).toBe(true);
    expect(tl.totalFrames).toBeGreaterThan(0);
  });

  it('cuts the episode into parts by level and plays each part on its own', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const parts = tl.parts;
    expect(parts.length).toBeGreaterThanOrEqual(2);
    const first = partTimeline(tl, 0);
    expect(first.totalFrames).toBe(parts[0].to - parts[0].from);
    expect(first.segments.every((s) => s.from >= 0)).toBe(true);
    expect(first.segments.every((s) => s.to <= first.totalFrames)).toBe(true);
  });

  it('slices the timeline to a frame range and moves every range with it', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const from = 30;
    const to = 90;
    const slice = sliceTimeline(tl, from, to);
    expect(slice.totalFrames).toBe(to - from);
    // The first segment of a slice keeps its own start (the slice shows its beginning), so it may run past the
    // slice's own length; every other segment sits inside it.
    slice.segments.forEach((seg, i) => {
      if (i === 0) {
        expect(seg.from).toBeLessThan(0);
      } else {
        expect(seg.from).toBeGreaterThanOrEqual(0);
        expect(seg.to).toBeLessThanOrEqual(to - from);
      }
    });
    for (const v of slice.voice) {
      expect(v.from).toBeGreaterThanOrEqual(0);
      expect(v.to).toBeLessThanOrEqual(to - from);
    }
  });

  it('previews the first seconds of the episode', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const preview = previewTimeline(tl, 2);
    expect(preview.totalFrames).toBeLessThan(tl.totalFrames);
    expect(preview.totalFrames).toBe(tl.fps * 2);
  });

  it('knows the frame of the episode a part starts at', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    expect(partStart(tl, 0)).toBe(0);
    expect(partStart(tl, 1)).toBe(tl.parts[1].from);
    // A part plays the episode from that frame, so anything timed against the episode moves with it.
    expect(partStart(tl, 1)).toBeGreaterThan(0);
  });
});

describe('shared player: cuts', () => {
  it('plans a cut at every segment boundary and never buries a short segment', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const cuts = planCuts(tl.segments, tl.fps);
    expect(cuts.length).toBe(tl.segments.length - 1);
    cuts.forEach((cut, i) => {
      expect(cut.duration).toBeGreaterThan(0);
      expect(cut.duration).toBeLessThanOrEqual(Math.round(TRANSITION_SEC * tl.fps));
      // A cut never takes more than half of the segment it leaves or the one it enters.
      expect(cut.duration).toBeLessThanOrEqual(Math.ceil((tl.segments[i].to - tl.segments[i].from) / 2));
      expect(cut.duration).toBeLessThanOrEqual(Math.ceil((tl.segments[i + 1].to - tl.segments[i + 1].from) / 2));
    });
    expect(cuts.map((c) => c.from)).toEqual(tl.segments.slice(1).map((s) => s.from));
  });

  it('chooses a transition by the kind of the segment it enters', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const kinds = tl.segments.map((s) => s.kind);
    const rulesAt = kinds.indexOf('rules');
    const questionAt = kinds.indexOf('question');
    expect(rulesAt).toBeGreaterThanOrEqual(0);
    expect(questionAt).toBeGreaterThan(rulesAt);
    expect(transitionKind(tl.segments[rulesAt], tl.segments[questionAt])).toBe('zoomThrough');
  });
});

describe('shared player: bonus catalogue', () => {
  it('has a component for every registered bonus type', () => {
    expect(Object.keys(BONUS_COMPONENTS).length).toBeGreaterThan(0);
    for (const type of Object.keys(BONUS_COMPONENTS)) {
      expect(bonusComponent(type)).toBeTruthy();
    }
  });

  it('throws with the known types for an unknown bonus type', () => {
    expect(() => bonusComponent('no-such-bonus')).toThrow(/no-such-bonus/);
    expect(() => bonusComponent('no-such-bonus')).toThrow(/Known types:/);
  });
});

describe('shared player: metadata', () => {
  it('computes the duration from the episode it is given, not from a sample', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const meta = episodeMetadata(EPISODE, FORMAT);
    expect(meta.durationInFrames).toBe(tl.totalFrames);
    expect(meta.fps).toBe(tl.fps);
    expect(meta.width).toBe(2560);
    expect(meta.height).toBe(1440);
  });

  it('gives a part and a preview their own duration', () => {
    const tl = buildTimeline(EPISODE, {format: FORMAT});
    const parts = partCount(EPISODE, FORMAT);
    expect(parts).toBeGreaterThanOrEqual(2);
    const part = partMetadata(EPISODE, 0, FORMAT);
    expect(part.durationInFrames).toBeLessThan(tl.totalFrames);
    const preview = previewMetadata(EPISODE, 2, FORMAT);
    expect(preview.durationInFrames).toBe(tl.fps * 2);
  });
});
