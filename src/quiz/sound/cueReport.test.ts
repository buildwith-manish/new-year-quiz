import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import * as audio from '../../kit/audio';
import * as engine from '../engine';
import * as sound from './index';

/** scripts/sfx/report_cues.mjs, run on a synthetic voiced episode through the real engine, with the same modules the CLI loads. */
const root = join(__dirname, '../../..');
const load = async (rel: string): Promise<any> => import(/* @vite-ignore */ join(root, rel));

const build = async (extra: Record<string, unknown> = {}) => {
  const {registriesFromDisk} = await load('scripts/voice/episodeVoice.mjs');
  const {buildReport} = await load('scripts/sfx/report_cues.mjs');
  const regs = registriesFromDisk(engine);
  const raw = JSON.parse(readFileSync(join(root, 'scripts/sfx/fixtures/voiced-episode.json'), 'utf8'));
  const ep = engine.parseEpisode(raw, {source: 'fixture', ...regs});
  const timeline = engine.buildTimeline(ep, {format: regs.formats.require(ep.format), bonusTypes: regs.bonusTypes});
  return {timeline, report: buildReport({timeline, audio, sound, seed: 1, depth: 6, margin: 3, withVoice: true, ...extra})};
};

describe('scripts/sfx/report_cues.mjs', () => {
  it('maps every engine cue through the sound layer and resolves them all', async () => {
    const {timeline, report} = await build();
    expect(timeline.voice.length).toBeGreaterThan(10);
    expect(report.engineCues).toBe(timeline.sounds.length);
    expect(report.resolved + report.dropped).toBe(report.requested);
    expect(report.dropped).toBe(0);
    expect(report.voiceOverlaps).toEqual([]);
  });

  it('ducks SFX that start under speech by the duck depth and leaves the rest alone', async () => {
    const {report} = await build();
    const under = report.cues.filter((c: any) => c.voiceSpeaking);
    const clear = report.cues.filter((c: any) => !c.voiceSpeaking && c.duckDb === 0);
    expect(under.length).toBeGreaterThan(5);
    expect(clear.length).toBeGreaterThan(5);
    for (const c of under) {
      expect(c.duckDb).toBeLessThanOrEqual(-5.9);
      expect(c.startDb).toBeLessThanOrEqual(c.baseDb - 5.9);
    }
    for (const c of clear) expect(c.startDb).toBe(c.baseDb);
  });

  it('is the same report every run, and has no ducking without a voice envelope', async () => {
    const a = await build();
    const b = await build();
    expect(JSON.stringify(a.report.cues)).toBe(JSON.stringify(b.report.cues));
    const bare = await build({withVoice: false});
    for (const c of bare.report.cues) {
      expect(c.duckDb).toBe(0);
      expect(c.startDb).toBe(c.baseDb);
    }
  });

  it('prints the kit cue table, the duck table and the checks', async () => {
    const {formatReport} = await load('scripts/sfx/report_cues.mjs');
    const {report} = await build();
    const text: string = formatReport(report, 'x');
    expect(text).toContain(report.table.split('\n')[0]);
    expect(text).toContain('== duck gain at each SFX cue');
    expect(text).toContain('== checks ==');
    expect(text).toMatch(/voice\/voice overlaps: none/);
  });

  it('voiceOverlaps and strictProblems find what they should', async () => {
    const {voiceOverlaps, strictProblems} = await load('scripts/sfx/report_cues.mjs');
    const v = [{id: 'a', from: 0, to: 100}, {id: 'b', from: 90, to: 150}, {id: 'c', from: 200, to: 220}];
    expect(voiceOverlaps(v).map(([x, y]: any[]) => `${x.id}${y.id}`)).toEqual(['ab']);
    expect(strictProblems({dropped: 0, voiceOverlaps: [], cues: []})).toEqual([]);
    expect(strictProblems({dropped: 2, voiceOverlaps: [1], cues: [{startsWithVoice: 'a'}]})).toHaveLength(3);
  });
});
