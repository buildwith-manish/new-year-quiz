import {describe, expect, it} from 'vitest';
import {
  contrastRatio,
  diffFrames,
  findStaticStretches,
  formatTable,
  formatTimestamp,
  judgeLoudness,
  loopLengthCheck,
  loopSeam,
  parseLoudnorm,
  planRender,
  RENDER_PROFILES,
  safeOvershoot,
  sampleTimes,
  YOUTUBE_LOUDNESS,
} from './index';

describe('sampling', () => {
  it('samples every N seconds, snapped to frames, never past the last frame', () => {
    const samples = sampleTimes({duration: 10, fps: 60, every: 2.5});
    expect(samples.map((s) => s.frame)).toEqual([0, 150, 300, 450]);
  });

  it('formats a table with aligned columns', () => {
    const table = formatTable(['a', 'bb'], [['x', 'y']]);
    expect(table.split('\n')).toHaveLength(3);
  });

  it('formats m:ss.ss timestamps', () => {
    expect(formatTimestamp(75.5)).toBe('1:15.50');
  });
});

describe('render profiles', () => {
  it('plans a render at the composition size for scale 1', () => {
    const plan = planRender(RENDER_PROFILES.final, {fps: 60, width: 2560, height: 1440, durationInFrames: 600});
    expect(plan).toMatchObject({width: 2560, height: 1440, outputFps: 60, everyNthFrame: 1, frames: 600});
  });

  it('reaches 3840x2160 (4K) at scale 1.5 on a 2560x1440 composition', () => {
    const plan = planRender({...RENDER_PROFILES.final, scale: 1.5}, {fps: 60, width: 2560, height: 1440, durationInFrames: 60});
    expect(plan.width).toBe(3840);
    expect(plan.height).toBe(2160);
  });

  it('only ever drops whole frames for a lower fps profile', () => {
    const plan = planRender(RENDER_PROFILES.draft, {fps: 60, width: 2560, height: 1440, durationInFrames: 600});
    expect(plan.outputFps).toBe(30);
    expect(plan.frames).toBe(300);
  });

  it('rejects a scale that is not a whole even size', () => {
    expect(() => planRender({...RENDER_PROFILES.final, scale: 0.333}, {fps: 60, width: 2560, height: 1440, durationInFrames: 10})).toThrow();
  });
});

describe('loudness', () => {
  it('parses the loudnorm JSON block from ffmpeg stderr', () => {
    const stderr = 'junk before\n{"input_i":"-15.3","input_tp":"-1.4","input_lra":"5.0","input_thresh":"-26.1"}\nmore junk';
    expect(parseLoudnorm(stderr)).toMatchObject({integrated: -15.3, truePeak: -1.4});
  });

  it('judges -14 LUFS as the target and reports gain needed', () => {
    expect(YOUTUBE_LOUDNESS).toMatchObject({integrated: -14, truePeak: -1});
    const verdict = judgeLoudness({integrated: -18, truePeak: -6, range: 5, threshold: -28});
    expect(verdict.ok).toBe(false);
    expect(verdict.gainDb).toBe(4);
  });

  it('passes within tolerance', () => {
    expect(judgeLoudness({integrated: -14.3, truePeak: -1.2, range: 5, threshold: -24}).ok).toBe(true);
  });
});

describe('motion audit', () => {
  it('finds a run of static pairs longer than the limit', () => {
    const still = (from: number, to: number) => ({from, to, mean: 0, changed: 0});
    const moving = (from: number, to: number) => ({from, to, mean: 5, changed: 0.01});
    const pairs = [still(0, 1), still(1, 2), still(2, 3), moving(3, 4), still(4, 4.5)];
    const stretches = findStaticStretches(pairs, {minSeconds: 1});
    expect(stretches).toHaveLength(1);
    expect(stretches[0]).toMatchObject({start: 0, end: 3});
  });

  it('diffs two equal-size frames', () => {
    const a = new Uint8Array([0, 0, 0, 255, 255, 255]);
    const b = new Uint8Array([0, 0, 0, 0, 0, 0]);
    expect(diffFrames(a, b)).toMatchObject({changed: 0.5});
  });
});

describe('safe area', () => {
  it('reports overshoot past the safe rect', () => {
    const safe = {left: 100, top: 100, right: 900, bottom: 500, width: 800, height: 400};
    const canvas = {width: 1280, height: 720};
    const overshoot = safeOvershoot({left: 0, top: 120, right: 200, bottom: 140}, safe, canvas);
    expect(overshoot).not.toBeNull();
    expect(overshoot!.left).toBeGreaterThan(0);
  });

  it('is null for a box fully inside the safe rect', () => {
    const safe = {left: 100, top: 100, right: 900, bottom: 500, width: 800, height: 400};
    const canvas = {width: 1280, height: 720};
    expect(safeOvershoot({left: 150, top: 150, right: 300, bottom: 300}, safe, canvas)).toBeNull();
  });
});

describe('contrast', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBe(21);
  });
});

describe('loop checks', () => {
  it('flags a period that does not fit a whole number of cycles', () => {
    expect(loopLengthCheck([2, 2.5, 24], 10, 60).clean).toBe(false);
  });

  it('is clean when a clip loops without a seam', () => {
    const frames = 60;
    const sample = (f: number) => [Math.sin((2 * Math.PI * f) / frames)];
    expect(loopSeam(sample, frames).clean).toBe(true);
  });
});
