import {describe, expect, it} from 'vitest';
import {buildTimeline, parseFormatManifest} from '../../engine';
import manifestJson from './format.json';
import {SAMPLE_FORBIDDEN_ANSWER_EPISODE} from './sample';
import {parseForbiddenAnswerData} from './types';

describe('format: forbidden-answer', () => {
  it('validates format.json manifest', () => {
    const m = parseFormatManifest(manifestJson);
    expect(m.name).toBe('forbidden-answer');
    expect(m.variant).toBe('dontsay');
  });

  it('parses exclusions and builds a valid timeline', () => {
    const m = parseFormatManifest(manifestJson);
    const tl = buildTimeline(SAMPLE_FORBIDDEN_ANSWER_EPISODE, {format: m});
    expect(tl.totalFrames).toBeGreaterThan(0);
    expect(parseForbiddenAnswerData(SAMPLE_FORBIDDEN_ANSWER_EPISODE.questions[1]).exclusions).toEqual(['Banana', 'Orange']);
  });
});
