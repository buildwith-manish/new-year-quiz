import {describe, expect, it} from 'vitest';
import type {BonusTypeManifest} from '../../engine';
import {defaultPhaseTimes, phaseAtTime, phaseProgress, phaseTimesFromFrames, roundDuration} from './contract';

const manifest: BonusTypeManifest = {type: 't', phases: [{id: 'intro', sec: 2}, {id: 'play', sec: 5, timer: true}, {id: 'reveal', sec: 3}]};

describe('bonus contract', () => {
  it('places phases back to back, timings override', () => {
    const ph = defaultPhaseTimes(manifest, {timings: {play: 8}});
    expect(ph.play).toEqual({from: 2, to: 10});
    expect(roundDuration(ph)).toBe(13);
  });
  it('finds the phase and its progress', () => {
    const ph = defaultPhaseTimes(manifest, {timings: {}});
    expect(phaseAtTime(manifest, ph, 1)).toBe('intro');
    expect(phaseAtTime(manifest, ph, 3)).toBe('play');
    expect(phaseAtTime(manifest, ph, 99)).toBe('reveal');
    expect(phaseProgress(ph, 'play', 4.5)).toBe(0.5);
  });
  it('converts frame ranges to round seconds', () => {
    expect(phaseTimesFromFrames({a: {from: 120, to: 240}}, 60, 60).a).toEqual({from: 1, to: 3});
  });
});
