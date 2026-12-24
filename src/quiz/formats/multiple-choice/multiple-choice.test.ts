import {describe, expect, it} from 'vitest';
import {buildTimeline, parseFormatManifest} from '../../engine';
import {episodeMetadata, partCount, partMetadata, previewMetadata} from '../_shared';
import {MULTIPLE_CHOICE_MANIFEST} from './MultipleChoiceEpisode';
import {SAMPLE_MULTIPLE_CHOICE_EPISODE, SAMPLE_MULTIPLE_CHOICE_RAW} from './sample';

describe('format: multiple-choice', () => {
  it('validates format.json manifest', () => {
    const m = parseFormatManifest(MULTIPLE_CHOICE_MANIFEST);
    expect(m.name).toBe('multiple-choice');
    expect(m.variant).toBe('base');
    expect(m.parts).toEqual({by: 'level'});
  });

  it('parses the sample episode and builds a valid timeline', () => {
    const tl = buildTimeline(SAMPLE_MULTIPLE_CHOICE_EPISODE, {format: MULTIPLE_CHOICE_MANIFEST});
    expect(tl.totalFrames).toBeGreaterThan(0);
    expect(tl.segments.filter((s) => s.kind === 'question')).toHaveLength(5);
    expect(tl.segments.some((s) => s.kind === 'rules')).toBe(true);
    expect(tl.segments.some((s) => s.kind === 'levelCard')).toBe(true);
    expect(tl.segments.some((s) => s.kind === 'scoreboard')).toBe(true);
    expect(tl.segments.some((s) => s.kind === 'outro')).toBe(true);
  });

  it('has five questions over two levels', () => {
    expect(SAMPLE_MULTIPLE_CHOICE_EPISODE.questions).toHaveLength(5);
    expect(SAMPLE_MULTIPLE_CHOICE_EPISODE.levels.map((l) => l.id)).toEqual(['warmup', 'main']);
    expect(SAMPLE_MULTIPLE_CHOICE_EPISODE.questions.filter((q) => q.level === 'warmup')).toHaveLength(2);
    expect(SAMPLE_MULTIPLE_CHOICE_EPISODE.questions.filter((q) => q.level === 'main')).toHaveLength(3);
  });

  it('exercises the iOS looks', () => {
    const looks = SAMPLE_MULTIPLE_CHOICE_EPISODE.questions.map((q) => (q.data as {look?: string} | undefined)?.look);
    expect(new Set(looks)).toEqual(new Set(['control-center', 'messages', 'maps', 'photos', 'safari']));
  });

  it('carries every word on screen in the episode copy', () => {
    const copy = (SAMPLE_MULTIPLE_CHOICE_RAW as {copy: Record<string, unknown>}).copy;
    expect(copy).toBeTruthy();
    const rules = copy.rules as {heading: string; rows: {label: string; value: string}[]};
    expect(rules.heading).toBe('How to Play');
    expect(rules.rows.length).toBeGreaterThan(0);
    for (const row of rules.rows) {
      expect(row.label.length).toBeGreaterThan(0);
      expect(row.value.length).toBeGreaterThan(0);
    }
    const scoreboard = copy.scoreboard as {ranks: {name: string; range: string}[]};
    expect(scoreboard.ranks.length).toBeGreaterThan(0);
    for (const rank of scoreboard.ranks) {
      expect(rank.name).toBeTruthy();
      expect(rank.range).toBeTruthy();
    }
    const reminder = copy.reminder as {text: string; atSec: number};
    expect(reminder.text).toBeTruthy();
    expect(reminder.atSec).toBeGreaterThanOrEqual(0);
  });

  it('cuts the episode into a part per level, plus the finale', () => {
    const parts = partCount(SAMPLE_MULTIPLE_CHOICE_EPISODE, MULTIPLE_CHOICE_MANIFEST);
    // Two levels: the hook and the rules play with the first level, the scoreboard and the outro are the finale.
    expect(parts).toBe(3);
    const full = episodeMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, MULTIPLE_CHOICE_MANIFEST);
    const part = partMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, 0, MULTIPLE_CHOICE_MANIFEST);
    expect(part.durationInFrames).toBeGreaterThan(0);
    expect(part.durationInFrames).toBeLessThan(full.durationInFrames);
    const last = partMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, parts - 1, MULTIPLE_CHOICE_MANIFEST);
    expect(last.durationInFrames).toBeGreaterThan(0);
  });

  it('computes every composition duration from the episode it is given', () => {
    const full = episodeMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, MULTIPLE_CHOICE_MANIFEST);
    expect(full.durationInFrames).toBeGreaterThan(0);
    expect(full.width).toBe(2560);
    expect(full.height).toBe(1440);
    const preview = previewMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, 24, MULTIPLE_CHOICE_MANIFEST);
    expect(preview.durationInFrames).toBe(24 * full.fps);
    expect(preview.durationInFrames).toBeLessThan(full.durationInFrames);
  });
});
