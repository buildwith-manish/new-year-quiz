import {describe, expect, it} from 'vitest';
import {buildTimeline, parseFormatManifest} from '../../engine';
import manifestJson from './format.json';
import {SAMPLE_REVEAL_EPISODE} from './sample';
import {getStateGeo, parseRevealData} from './types';

describe('format: reveal', () => {
  it('validates format.json manifest', () => {
    const m = parseFormatManifest(manifestJson);
    expect(m.name).toBe('reveal');
  });

  it('resolves states from states-geo.json', () => {
    const ca = getStateGeo('California');
    expect(ca?.fips).toBe('06');
    expect(ca?.shape.length).toBeGreaterThan(20);
  });

  it('builds a valid timeline and parses all three modes', () => {
    const m = parseFormatManifest(manifestJson);
    const tl = buildTimeline(SAMPLE_REVEAL_EPISODE, {format: m});
    expect(tl.totalFrames).toBeGreaterThan(0);
    expect(parseRevealData(SAMPLE_REVEAL_EPISODE.questions[0]).mode).toBe('shape');
    expect(parseRevealData(SAMPLE_REVEAL_EPISODE.questions[1]).mode).toBe('pixel');
    expect(parseRevealData(SAMPLE_REVEAL_EPISODE.questions[2]).mode).toBe('crop');
  });
});
