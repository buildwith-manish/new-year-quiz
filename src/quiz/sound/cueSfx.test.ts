import {describe, expect, it} from 'vitest';
import {sfxInfo} from '../../kit/audio';
import type {SoundCue} from '../engine';
import {DEFAULT_SFX_THEME, soundCuesToSfx} from './cueSfx';

const FPS = 60;
const c = (kind: SoundCue['kind'], frame: number, extra: Partial<SoundCue> = {}): SoundCue => ({kind, frame, segment: 0, ...extra});

describe('soundCuesToSfx', () => {
  it('maps a simple kind to its themed family at the right time', () => {
    const [out] = soundCuesToSfx([c('transition', 120)], FPS);
    expect(out.name).toBe(DEFAULT_SFX_THEME.transition);
    expect(out.at).toBeCloseTo(2, 6);
  });

  it('honours theme overrides', () => {
    const [out] = soundCuesToSfx([c('levelCard', 0)], FPS, {levelCard: 'chime-success'});
    expect(out.name).toBe('chime-success');
  });

  it('a plain tick plays an un-pitched cue', () => {
    const [out] = soundCuesToSfx([c('tick', 60, {remaining: 5})], FPS);
    expect(out.name).toBe('tick');
    expect(out.note).toBeUndefined();
  });

  it('urgent ticks climb in pitch as remaining falls, within one segment', () => {
    const cues = [c('urgentTick', 0, {segment: 7, remaining: 3}), c('urgentTick', 60, {segment: 7, remaining: 2}), c('urgentTick', 120, {segment: 7, remaining: 1})];
    const out = soundCuesToSfx(cues, FPS);
    const notes = out.map((o) => o.note!);
    expect(notes[0]).toBe(0);
    expect(notes[1]).toBeGreaterThan(notes[0]);
    expect(notes[2]).toBeGreaterThan(notes[1]);
  });

  it('urgent ticks in different segments climb independently', () => {
    const cues = [c('urgentTick', 0, {segment: 1, remaining: 3}), c('urgentTick', 60, {segment: 2, remaining: 1})];
    const out = soundCuesToSfx(cues, FPS);
    expect(out[0].note).toBe(0); // first of its own (3-second) countdown
    expect(out[1].note).toBe(0); // first of its own (1-second) countdown, independent of segment 1
  });

  it('reveal becomes a timed rise + hit + chime', () => {
    const revealAt = 10; // seconds
    const out = soundCuesToSfx([c('reveal', revealAt * FPS)], FPS);
    expect(out).toHaveLength(3);
    const [rise, hit, chime] = out;
    expect(rise.name).toBe(DEFAULT_SFX_THEME.revealRise);
    expect(rise.variant).toBe(1);
    expect(rise.at).toBeCloseTo(revealAt - sfxInfo(DEFAULT_SFX_THEME.revealRise, 1).duration, 6);
    expect(hit.name).toBe(DEFAULT_SFX_THEME.revealHit);
    expect(hit.at).toBeCloseTo(revealAt, 6);
    expect(chime.name).toBe(DEFAULT_SFX_THEME.revealChime);
    expect(chime.at).toBeCloseTo(revealAt + DEFAULT_SFX_THEME.revealChimeDelaySec, 6);
  });

  it('is sorted by time regardless of input order', () => {
    const out = soundCuesToSfx([c('scoreCard', 120), c('transition', 0)], FPS);
    expect(out.map((o) => o.at)).toEqual([...out.map((o) => o.at)].sort((a, b) => a - b));
  });

  it('is pure: same input, same output', () => {
    const cues = [c('transition', 0), c('reveal', 300)];
    expect(soundCuesToSfx(cues, FPS)).toEqual(soundCuesToSfx(cues, FPS));
  });
});
