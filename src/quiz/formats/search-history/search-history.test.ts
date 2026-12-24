import {describe, expect, it} from 'vitest';
import {buildTimeline, parseFormatManifest} from '../../engine';
import manifestJson from './format.json';
import {SAMPLE_SEARCH_HISTORY_EPISODE} from './sample';
import {searchRoundKeySoundSecs} from './SearchRound';
import {typedCharsAtSec, typingKeySoundSecs} from './typing';

describe('format: search-history', () => {
  it('validates format.json manifest', () => {
    const m = parseFormatManifest(manifestJson);
    expect(m.name).toBe('search-history');
  });

  it('builds a valid timeline for the sample episode', () => {
    const m = parseFormatManifest(manifestJson);
    const tl = buildTimeline(SAMPLE_SEARCH_HISTORY_EPISODE, {format: m});
    expect(tl.totalFrames).toBeGreaterThan(0);
    expect(tl.segments.filter((s) => s.kind === 'question')).toHaveLength(2);
  });

  it('types deterministically and emits word-synced key sound cues', () => {
    const text = 'hello world test';
    expect(typedCharsAtSec(0, 1, text, 0.05)).toBe(0);
    expect(typedCharsAtSec(10, 1, text, 0.05)).toBe(text.length);
    const sounds = typingKeySoundSecs(1, text, 0.05);
    expect(sounds.length).toBe(3);
    expect(sounds[0]).toBeCloseTo(1, 5);
    const roundSounds = searchRoundKeySoundSecs(SAMPLE_SEARCH_HISTORY_EPISODE.questions[0], 1);
    expect(roundSounds.length).toBeGreaterThan(5);
  });
});
