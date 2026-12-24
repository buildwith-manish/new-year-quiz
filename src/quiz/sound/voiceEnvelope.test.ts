import {describe, expect, it} from 'vitest';
import {createDuck} from '../../kit/audio';
import type {VoiceCue} from '../engine';
import {ASSUMED_VOICE_DB, buildVoiceEnvelope} from './voiceEnvelope';

const cueAt = (from: number, to: number): VoiceCue => ({id: 'a', sec: (to - from) / 60, from, to, slot: 'hook', segment: 0});

describe('buildVoiceEnvelope', () => {
  it('is silent outside a voice cue and at the assumed level inside one', () => {
    const env = buildVoiceEnvelope([cueAt(60, 120)], 60, 180); // 1s..2s of a 3s timeline
    const idxAt = (sec: number) => Math.round(sec * env.hz);
    expect(env.rms[idxAt(0.2)]).toBe(0);
    expect(env.rms[idxAt(1.5)]).toBeGreaterThan(0);
    expect(env.rms[idxAt(2.5)]).toBe(0);
  });

  it('the in-cue level matches ASSUMED_VOICE_DB (so it stays in sync with scripts/voice/master_voice.py)', () => {
    const env = buildVoiceEnvelope([cueAt(0, 60)], 60, 60);
    expect(20 * Math.log10(env.rms[0])).toBeCloseTo(ASSUMED_VOICE_DB, 5);
  });

  it('a custom level and hz are honoured', () => {
    const env = buildVoiceEnvelope([cueAt(0, 30)], 60, 60, {hz: 10, levelDb: -6});
    expect(env.hz).toBe(10);
    expect(20 * Math.log10(env.rms[0])).toBeCloseTo(-6, 5);
  });

  it('is pure: same input, same output', () => {
    const voice = [cueAt(10, 40), cueAt(50, 90)];
    expect(buildVoiceEnvelope(voice, 60, 120)).toEqual(buildVoiceEnvelope(voice, 60, 120));
  });

  it('feeds kit/audio createDuck a real duck curve', () => {
    const env = buildVoiceEnvelope([cueAt(0, 60)], 60, 120); // speaking for the first second of two
    const duck = createDuck(env);
    expect(duck.gainAtFrame(30, 60)).toBeLessThan(duck.gainAtFrame(90, 60));
    expect(duck.gainAtFrame(600, 60)).toBeCloseTo(1, 2); // long after the clip, fully released
  });
});
