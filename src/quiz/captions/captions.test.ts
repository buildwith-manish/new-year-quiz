import {describe, expect, it} from 'vitest';
import {buildTimeline, parseEpisode} from '../engine';
import {activeCaptionAt, buildChapters, formatChaptersText, formatSrtTime, toSrt} from './index';

describe('captions & chapters (10A)', () => {
  it('formats SRT timestamps and cues', () => {
    expect(formatSrtTime(0)).toBe('00:00:00,000');
    expect(formatSrtTime(65.5)).toBe('00:01:05,500');
    const cues = [{startSec: 0, endSec: 2.5, text: 'Hello world'}];
    expect(activeCaptionAt(cues, 1.2)?.text).toBe('Hello world');
    expect(activeCaptionAt(cues, 3.0)).toBeUndefined();
    expect(toSrt(cues)).toContain('00:00:00,000 --> 00:00:02,500');
  });

  it('builds YouTube chapter markers from any episode timeline', () => {
    const ep = parseEpisode({
      schema: 1,
      format: 'emoji-clue',
      variant: 'base',
      title: 'Test Episode',
      levels: [{id: 'l1', name: 'Level 1'}],
      questions: [{id: 'q1', level: 'l1', prompt: 'P', answer: 'A'}],
    });
    const tl = buildTimeline(ep);
    const chapters = buildChapters(ep, tl);
    expect(chapters[0].timestamp).toBe('0:00');
    expect(formatChaptersText(chapters)).toContain('0:00 Test Episode');
    expect(formatChaptersText(chapters)).toContain('Level 1');
  });
});
