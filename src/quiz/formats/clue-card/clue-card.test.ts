import {describe, expect, it} from 'vitest';
import {buildTimeline, parseFormatManifest} from '../../engine';
import {fitClueFontSize} from './clueFit';
import {clueRevealTimes} from './clueLayout';
import manifestJson from './format.json';
import {SAMPLE_CLUE_CARD_EPISODE} from './sample';

describe('format: clue-card', () => {
  it('validates format.json manifest', () => {
    const m = parseFormatManifest(manifestJson);
    expect(m.name).toBe('clue-card');
    expect(m.variant).toBe('nfl');
  });

  it('fits clue font sizes and spaces reveal times deterministically', () => {
    expect(fitClueFontSize('Short clue')).toBe(26);
    expect(fitClueFontSize('A'.repeat(120))).toBeLessThan(26);
    const times = clueRevealTimes(3, 1, 6);
    expect(times).toEqual([1, 3, 5]);
  });

  it('builds a valid timeline for the sample episode', () => {
    const m = parseFormatManifest(manifestJson);
    const tl = buildTimeline(SAMPLE_CLUE_CARD_EPISODE, {format: m});
    expect(tl.totalFrames).toBeGreaterThan(0);
    expect(tl.segments.filter((s) => s.kind === 'question')).toHaveLength(2);
  });
});
