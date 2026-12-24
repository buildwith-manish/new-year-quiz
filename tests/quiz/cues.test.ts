import {describe, expect, it} from 'vitest';
import {SOUND_CUE_KINDS, buildTimeline, parseEpisode, timerTicks, type Segment} from '../../src/quiz/engine';
import {fixtureBonus, fixtureEpisode, fixtureFormats} from './helpers';

const formats = fixtureFormats();
const bonusTypes = fixtureBonus();
const build = (raw: any) => {
  const ep = parseEpisode(raw, {formats, bonusTypes});
  return buildTimeline(ep, {format: formats.require(ep.format), bonusTypes});
};

describe('timerTicks', () => {
  it('one beat per whole second with the seconds left; the last urgentSec are urgent', () => {
    const t = timerTicks({from: 100, to: 400}, 60, 3);
    expect(t.map((b) => b.frame)).toEqual([100, 160, 220, 280, 340]);
    expect(t.map((b) => b.remaining)).toEqual([5, 4, 3, 2, 1]);
    expect(t.map((b) => b.urgent)).toEqual([false, false, true, true, true]);
  });
  it('a fractional timer starts on its fractional second', () => {
    expect(timerTicks({from: 0, to: 150}, 60, 3).map((b) => b.remaining)).toEqual([3, 2, 1]);
  });
  it('empty timer has no beats', () => {
    expect(timerTicks({from: 10, to: 10}, 60, 3)).toEqual([]);
  });
});

describe('sound cues', () => {
  const tl = build(fixtureEpisode());
  const qs = tl.segments.filter((s): s is Extract<Segment, {kind: 'question'}> => s.kind === 'question');

  it('only known kinds, sorted, inside the timeline', () => {
    for (const c of tl.sounds) {
      expect(SOUND_CUE_KINDS).toContain(c.kind);
      expect(c.frame).toBeGreaterThanOrEqual(0);
      expect(c.frame).toBeLessThanOrEqual(tl.totalFrames);
    }
    tl.sounds.forEach((c, i) => i > 0 && expect(c.frame).toBeGreaterThanOrEqual(tl.sounds[i - 1].frame));
  });
  it('each question: in, options, countdown, time up, reveal', () => {
    const q1 = qs[0];
    const own = tl.sounds.filter((c) => c.segment === q1.index).map((c) => c.kind);
    expect(own).toEqual(['transition', 'questionIn', 'optionsIn', 'timerStart', 'tick', 'tick', 'urgentTick', 'urgentTick', 'urgentTick', 'timeUp', 'reveal']);
    expect(tl.sounds.find((c) => c.kind === 'timeUp' && c.segment === q1.index)!.frame).toBe(q1.phases.hold.from);
  });
  it('counts per timer length (question 5 has 3 s: all urgent)', () => {
    const own = tl.sounds.filter((c) => c.segment === qs[4].index);
    expect(own.filter((c) => c.kind === 'tick')).toHaveLength(0);
    expect(own.filter((c) => c.kind === 'urgentTick').map((c) => c.remaining)).toEqual([3, 2, 1]);
  });
  it('bonus: in, countdown over its timer phase, reveal after it', () => {
    const b = tl.segments.find((s) => s.kind === 'bonus')!;
    if (b.kind !== 'bonus') throw new Error();
    const own = tl.sounds.filter((c) => c.segment === b.index);
    expect(own.filter((c) => c.kind === 'tick' || c.kind === 'urgentTick')).toHaveLength(8);
    expect(own.find((c) => c.kind === 'reveal')!.frame).toBe(b.phases.reveal.from);
  });
  it('one each for cards, did-you-know, scoreboard, outro and end screen', () => {
    const count = (k: string) => tl.sounds.filter((c) => c.kind === k).length;
    expect(count('levelCard')).toBe(3);
    expect(count('scoreCard')).toBe(3);
    expect(count('dyk')).toBe(1);
    expect(count('bonusIn')).toBe(1);
    expect(count('scoreboard')).toBe(1);
    expect(count('outro')).toBe(1);
    expect(count('endScreen')).toBe(1);
    expect(count('transition')).toBe(tl.segments.length - 1);
  });
  it('moves an accent off a voice start, never a countdown tick', () => {
    const raw = fixtureEpisode();
    raw.questions[0].voice = {intro: {id: 'q1i', sec: 0.5}, reveal: {id: 'q1v', sec: 1}};
    const t2 = build(raw);
    const q1 = t2.segments.find((s) => s.kind === 'question')!;
    if (q1.kind !== 'question') throw new Error();
    const qin = t2.sounds.find((c) => c.kind === 'questionIn' && c.segment === q1.index)!;
    expect(qin).toMatchObject({frame: q1.phases.intro.from + 12, nudgedFrom: q1.phases.intro.from});
    const rev = t2.sounds.find((c) => c.kind === 'reveal' && c.segment === q1.index)!;
    expect(rev.frame).toBe(q1.phases.reveal.from + 12);
    for (const c of t2.sounds.filter((x) => x.kind === 'tick' || x.kind === 'urgentTick')) expect(c.nudgedFrom).toBeUndefined();
  });
});
