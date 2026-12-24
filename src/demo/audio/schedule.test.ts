import {describe, expect, it} from 'vitest';
import {resolveCues} from '../../kit/audio';
import {DEMO_EPISODE} from './episode';
import {audioSchedule} from './schedule';

describe('audio demo schedule', () => {
  const s = audioSchedule(DEMO_EPISODE);
  const r = resolveCues(s.cues, {seed: DEMO_EPISODE.seed});

  it('keeps every cue within the limits', () => {
    expect(r.dropped).toEqual([]);
  });
  it('ticks once per second and rises in pitch during the warning', () => {
    const ticks = r.cues.filter((c) => c.name === 'tick');
    expect(ticks).toHaveLength(DEMO_EPISODE.countdownSeconds);
    const notes = ticks.flatMap((c) => (c.note === undefined ? [] : [c.note]));
    expect(notes).toHaveLength(DEMO_EPISODE.warnSeconds);
    expect([...notes].sort((a, b) => a - b)).toEqual(notes);
  });
  it('warns once and hits on the reveal', () => {
    expect(r.cues.filter((c) => c.name === 'soft-warn').map((c) => c.at)).toEqual([s.warnAt]);
    expect(r.cues.find((c) => c.name === 'impact-soft')?.at).toBe(s.revealAt);
  });
});
