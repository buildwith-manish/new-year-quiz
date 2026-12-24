import {describe, expect, it} from 'vitest';
import {DEFAULT_TIMINGS, buildTimeline, fitSlot, locate, parseEpisode, phaseAt, phasesOf, remainingSec, type Segment, type Timeline} from '../../src/quiz/engine';
import {errorOf, fixtureBonus, fixtureEpisode, fixtureFormats} from './helpers';

const formats = fixtureFormats();
const bonusTypes = fixtureBonus();
const build = (raw: any, extra: object = {}): Timeline => {
  const ep = parseEpisode(raw, {formats, bonusTypes});
  return buildTimeline(ep, {format: formats.require(ep.format), bonusTypes, ...extra});
};
const q = (tl: Timeline, n: number) => tl.segments.find((s): s is Extract<Segment, {kind: 'question'}> => s.kind === 'question' && s.question.number === n)!;
const len = (r: {from: number; to: number}) => r.to - r.from;

describe('fitSlot', () => {
  it('default without voice, max(min, clips + gaps + pad) with voice', () => {
    expect(fitSlot({defaultSec: 5.5, minSec: 2.2, clips: [], gapSec: 0.25, padSec: 0.3})).toBe(5.5);
    expect(fitSlot({defaultSec: 5.5, minSec: 2.2, clips: [{id: 'a', sec: 1}], gapSec: 0.25, padSec: 0.3})).toBe(2.2);
    expect(fitSlot({defaultSec: 5.5, minSec: 2.2, clips: [{id: 'a', sec: 4}, {id: 'b', sec: 2}], gapSec: 0.25, padSec: 0.3})).toBeCloseTo(6.55);
    expect(fitSlot({defaultSec: 3, clips: [{id: 'a', sec: 1}], gapSec: 0, padSec: 0.3})).toBe(3);
  });
});

describe('timeline without voice (defaults)', () => {
  const tl = build(fixtureEpisode());

  it('orders the segments', () => {
    expect(tl.segments.map((s) => (s.kind === 'question' ? `q${s.question.number}` : s.kind === 'bonus' ? `bonus:${s.bonus.type}` : s.kind))).toEqual([
      'hook',
      'rules',
      'levelCard',
      'q1',
      'q2',
      'bonus:search',
      'scoreCard',
      'levelCard',
      'q3',
      'q4',
      'scoreCard',
      'levelCard',
      'q5',
      'scoreCard',
      'scoreboard',
      'outro',
    ]);
  });
  it('is contiguous from frame 0 and indexes every segment', () => {
    expect(tl.segments[0].from).toBe(0);
    tl.segments.forEach((s, i) => {
      expect(s.index).toBe(i);
      if (i > 0) expect(s.from).toBe(tl.segments[i - 1].to);
      expect(s.startSec).toBe(s.from / 60);
    });
    expect(tl.totalFrames).toBe(tl.segments[tl.segments.length - 1].to);
    expect(tl.totalSec).toBe(tl.totalFrames / 60);
  });
  it('uses the defaults, format over engine (60 fps)', () => {
    expect(tl.timings.timerSec).toBe(5);
    expect(len(tl.segments[0])).toBe(360); // hook 6 s
    expect(len(tl.segments[1])).toBe(240); // rules 4 s
    expect(len(tl.segments[2])).toBe(210); // level card 3.5 s
    const p = q(tl, 1).phases;
    expect([p.intro, p.read, p.timer, p.hold, p.reveal].map(len)).toEqual([60, 330, 300, 18, 150]);
    expect(p.dyk).toBeUndefined();
  });
  it('question phases are back to back inside the segment', () => {
    for (const s of tl.segments) {
      const list = phasesOf(s);
      if (!list.length) continue;
      expect(list[0][1].from).toBe(s.from);
      list.forEach(([, r], i) => i > 0 && expect(r.from).toBe(list[i - 1][1].to));
      expect(list[list.length - 1][1].to).toBe(s.to);
    }
  });
  it('timer: question over level over format', () => {
    expect(q(tl, 1).timerSec).toBe(5);
    expect(q(tl, 3).timerSec).toBe(7);
    expect(q(tl, 4).timerSec).toBe(4);
    expect(q(tl, 5).timerSec).toBe(3);
    expect(len(q(tl, 5).phases.timer)).toBe(180);
  });
  it('did-you-know adds its phase', () => {
    expect(len(q(tl, 2).phases.dyk!)).toBe(168);
  });
  it('bonus phases come from the type manifest', () => {
    const b = tl.segments.find((s) => s.kind === 'bonus')!;
    if (b.kind !== 'bonus') throw new Error();
    expect(b.phaseOrder).toEqual(['intro', 'searches', 'play', 'reveal', 'result']);
    expect(b.timerPhase).toBe('play');
    expect(b.phaseOrder.map((p) => len(b.phases[p]))).toEqual([120, 240, 480, 180, 180]);
    expect(b.level.id).toBe('easy');
  });
  it('outro ends with the end screen', () => {
    const o = tl.segments[tl.segments.length - 1];
    if (o.kind !== 'outro') throw new Error();
    expect(len(o)).toBe(1500);
    expect(o.endScreen).toEqual({from: o.to - 900, to: o.to});
  });
  it('has no voice cues', () => {
    expect(tl.voice).toEqual([]);
  });
  it('is deterministic', () => {
    expect(JSON.stringify(build(fixtureEpisode()))).toBe(JSON.stringify(tl));
  });
});

describe('voice sets shot length', () => {
  const raw = fixtureEpisode();
  raw.voice = {
    hook: [{id: 'hook1', sec: 4}, {id: 'hook2', sec: 3}],
    levelCards: {medium: {id: 'lvl2', sec: 5}},
    outro: [{id: 'out1', sec: 9}, {id: 'out2', sec: 4}],
  };
  raw.questions[0].voice = {intro: {id: 'q1i', sec: 0.8}, read: {id: 'q1r', sec: 1.2}, reveal: {id: 'q1v', sec: 4.1}};
  raw.questions[1].voice = {read: {id: 'q2r', sec: 6.01}, dyk: {id: 'q2d', sec: 3}};
  raw.bonus[0].voice = {intro: {id: 'b1i', sec: 3.5}};
  const tl = build(raw);
  const s = (sec: number) => Math.ceil(sec * 60 - 1e-6);

  it('stretches slots to clips + gaps + pad, never below the default', () => {
    expect(len(tl.segments[0])).toBe(s(4 + 0.25 + 3 + 0.3)); // hook 7.55 > 6
    const lvl2 = tl.segments.filter((x) => x.kind === 'levelCard')[1];
    expect(len(lvl2)).toBe(s(5.3));
    const p1 = q(tl, 1).phases;
    expect(len(p1.intro)).toBe(s(1.1)); // 0.8 + 0.3 > 1
    expect(len(p1.read)).toBe(s(2.2)); // short read clip: the read floor
    expect(len(p1.reveal)).toBe(s(4.4));
    expect(len(q(tl, 2).phases.read)).toBe(s(6.31));
  });
  it('timer and hold never stretch', () => {
    expect(len(q(tl, 1).phases.timer)).toBe(300);
    expect(len(q(tl, 1).phases.hold)).toBe(18);
  });
  it('did-you-know: lead, then the clip', () => {
    const p = q(tl, 2).phases;
    expect(len(p.dyk!)).toBe(s(0.1 + 3 + 0.3));
    const v = tl.voice.find((x) => x.id === 'q2d')!;
    expect(v.from).toBe(p.dyk!.from + 6);
    expect(v.slot).toBe('q2.dyk');
  });
  it('bonus voiced phase stretches, the rest stays', () => {
    const b = tl.segments.find((x) => x.kind === 'bonus')!;
    if (b.kind !== 'bonus') throw new Error();
    expect(len(b.phases.intro)).toBe(s(3.8));
    expect(len(b.phases.play)).toBe(480);
    expect(tl.voice.find((x) => x.id === 'b1i')).toMatchObject({from: b.phases.intro.from, slot: 'bonus.b1.intro'});
  });
  it('outro voice ends before the end screen', () => {
    const o = tl.segments[tl.segments.length - 1];
    if (o.kind !== 'outro') throw new Error();
    expect(len(o)).toBe(s(9 + 0.25 + 4 + 0.3 + 15));
    const last = tl.voice.find((x) => x.id === 'out2')!;
    expect(last.to).toBeLessThanOrEqual(o.endScreen!.from);
  });
  it('places clips back to back with the gap, labelled by slot', () => {
    const [h1, h2] = tl.voice.filter((x) => x.slot.startsWith('hook'));
    expect(h1).toMatchObject({id: 'hook1', from: 0, slot: 'hook.1'});
    expect(h2).toMatchObject({id: 'hook2', from: Math.floor(4.25 * 60), slot: 'hook.2'});
  });
  it('never cuts a clip and never overlaps two', () => {
    for (const v of tl.voice) {
      const seg = tl.segments[v.segment];
      expect(v.from).toBeGreaterThanOrEqual(seg.from);
      expect(v.to).toBeLessThanOrEqual(seg.to);
      expect(v.to - v.from).toBe(Math.ceil(v.sec * 60 - 1e-6));
    }
    tl.voice.forEach((v, i) => i > 0 && expect(v.from).toBeGreaterThanOrEqual(tl.voice[i - 1].to));
  });
  it('the voice list is sorted and each clip sits in its slot phase', () => {
    const p1 = q(tl, 1).phases;
    const r = tl.voice.find((x) => x.id === 'q1r')!;
    expect(r.from).toBe(p1.read.from);
    expect(r.to).toBeLessThanOrEqual(p1.read.to);
  });
});

describe('toggles, options and parts', () => {
  it('drops switched-off segments (format, then episode)', () => {
    const raw = {...fixtureEpisode(), format: 'minimal'};
    delete raw.bonus;
    const tl = build(raw);
    expect(new Set(tl.segments.map((s) => s.kind))).toEqual(new Set(['levelCard', 'question']));
    const tl2 = build({...raw, segments: {outro: true, levelCards: false}});
    expect(tl2.segments.map((s) => s.kind)).toEqual(['question', 'question', 'question', 'question', 'question', 'outro']);
  });
  it('firstLevelCard: false skips only the first', () => {
    const tl = build({...fixtureEpisode(), segments: {firstLevelCard: false}});
    expect(tl.segments.filter((s) => s.kind === 'levelCard').map((s) => (s.kind === 'levelCard' ? s.level.id : ''))).toEqual(['medium', 'hard']);
  });
  it('episode timings override the format', () => {
    const tl = build({...fixtureEpisode(), timings: {timerSec: 10, holdSec: 0.5}});
    expect(q(tl, 1).timerSec).toBe(10);
    expect(len(q(tl, 1).phases.hold)).toBe(30);
  });
  it('other fps', () => {
    const tl = build(fixtureEpisode(), {fps: 30});
    expect(tl.fps).toBe(30);
    expect(len(tl.segments[0])).toBe(180);
  });
  it('parts by level cover the timeline in order', () => {
    const tl = build(fixtureEpisode());
    expect(tl.parts.map((p) => p.label)).toEqual(['Easy', 'Medium', 'Hard', 'Finale']);
    expect(tl.parts[0].from).toBe(0);
    tl.parts.forEach((p, i) => {
      if (i > 0) expect(p.from).toBe(tl.parts[i - 1].to);
      expect(p.frames).toBe(p.to - p.from);
      for (let k = p.segments.from; k < p.segments.to; k++) expect(tl.segments[k].part).toBe(i);
    });
    expect(tl.parts[tl.parts.length - 1].to).toBe(tl.totalFrames);
    expect(tl.segments[0].part).toBe(0); // hook goes with the first level
    expect(tl.segments.find((s) => s.kind === 'bonus')!.part).toBe(0);
  });
  it('parts by length never split a segment and stay under the cap when they can', () => {
    const tl = build(fixtureEpisode(), {parts: {maxSec: 30}});
    for (const p of tl.parts) {
      const one = p.segments.to - p.segments.from === 1;
      expect(one || p.frames <= 1800).toBe(true);
    }
    expect(tl.parts.reduce((a, p) => a + p.frames, 0)).toBe(tl.totalFrames);
  });
  it('bonus rounds need the registry', () => {
    const ep = parseEpisode(fixtureEpisode(), {formats, bonusTypes});
    expect(errorOf(() => buildTimeline(ep))).toContain('episode bonus "b1" needs a bonus type registry');
  });
});

describe('lookups', () => {
  const tl = build(fixtureEpisode());
  const s = q(tl, 1);

  it('locate finds the segment and local frame', () => {
    expect(locate(tl, 0).segment.kind).toBe('hook');
    expect(locate(tl, s.from + 5)).toMatchObject({segment: s, local: 5});
    expect(locate(tl, s.from - 1).segment.index).toBe(s.index - 1);
    expect(locate(tl, tl.totalFrames + 100).segment.kind).toBe('outro');
  });
  it('phaseAt gives the phase, local frame and progress', () => {
    expect(phaseAt(s, s.phases.timer.from)).toMatchObject({phase: 'timer', local: 0, progress: 0});
    expect(phaseAt(s, s.phases.timer.from + 150)!.progress).toBe(0.5);
    expect(phaseAt(s, s.to + 10)!.phase).toBe('reveal');
    expect(phaseAt(tl.segments[0], 0)).toBeUndefined();
  });
  it('remainingSec counts down the timer', () => {
    expect(remainingSec(s.phases.timer, s.phases.timer.from, 60)).toBe(5);
    expect(remainingSec(s.phases.timer, s.phases.timer.from + 90, 60)).toBe(3.5);
    expect(remainingSec(s.phases.timer, s.phases.timer.to + 10, 60)).toBe(0);
  });
  it('engine defaults stay as documented', () => {
    expect(DEFAULT_TIMINGS).toMatchObject({readSec: 5.5, readMinSec: 2.2, holdSec: 0.3, revealSec: 2.5, clipPadSec: 0.3});
  });
});
