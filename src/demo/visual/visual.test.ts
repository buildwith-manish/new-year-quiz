import {describe, expect, it} from 'vitest';
import {sampleCamera} from '../../kit/camera';
import {TRANSITION_KINDS, auditTransition} from '../../kit/transitions';
import {QUIZ_CANVAS} from '../../quiz/theme';
import {CAMERA_TIMES, PUNCH_ZOOM, cameraKeyframes, cameraPhase, punchPose} from './camera';
import {TRANSITION_TIMING} from './episode';
import {transitionSegment, transitionsDemoFrames} from './TransitionsDemo';

const canvases = Object.values(QUIZ_CANVAS);

describe('every transition passes the kit audit at the quiz canvases', () => {
  for (const kind of TRANSITION_KINDS) {
    for (const c of canvases) {
      for (const tier of ['normal', 'calm'] as const) {
        it(`${kind} ${c.width}x${c.height}@${c.fps} ${tier}`, () => {
          const r = auditTransition({kind, fps: c.fps, width: c.width, height: c.height, duration: TRANSITION_TIMING.duration, tier});
          expect(r.violations).toEqual([]);
        });
      }
    }
  }
});

describe('camera demo', () => {
  const c = QUIZ_CANVAS.landscape;
  const target = {x: 1500, y: 160, width: 900, height: 700};
  const kf = cameraKeyframes(c, target);

  it('keyframe times strictly increase', () => {
    for (let i = 1; i < kf.length; i++) expect(kf[i].t).toBeGreaterThan(kf[i - 1].t);
  });
  it('starts and ends at rest', () => {
    const at = (s: number) => sampleCamera(kf, s);
    expect(at(0)).toMatchObject({x: 0, y: 0, scale: 1});
    expect(at(CAMERA_TIMES.total)).toMatchObject({x: 0, y: 0, scale: 1});
  });
  it('punch in reaches the punch zoom and never shows the canvas edge', () => {
    const p = punchPose(c, target);
    expect(p.scale).toBe(PUNCH_ZOOM);
    expect(Math.abs(p.x)).toBeLessThanOrEqual((c.width * (1 - 1 / PUNCH_ZOOM)) / 2 + 1e-9);
    expect(Math.abs(p.y)).toBeLessThanOrEqual((c.height * (1 - 1 / PUNCH_ZOOM)) / 2 + 1e-9);
  });
  it('push in grows the zoom, punch in lands on the pose', () => {
    expect(sampleCamera(kf, CAMERA_TIMES.pushEnd).scale).toBeGreaterThan(1);
    expect(sampleCamera(kf, CAMERA_TIMES.punchEnd)).toMatchObject({scale: PUNCH_ZOOM});
  });
  it('is deterministic', () => {
    expect(sampleCamera(kf, 5.4)).toEqual(sampleCamera(kf, 5.4));
  });
  it('names each move once', () => {
    expect(cameraPhase(1)).toBe('push');
    expect(cameraPhase(5.5)).toBe('punch');
    expect(cameraPhase(6.5)).toBe('hold');
    expect(cameraPhase(8)).toBe('release');
    expect(cameraPhase(9.5)).toBeNull();
  });
});

describe('transition demo timeline', () => {
  it('runs one segment per kind and stays on the last one', () => {
    const fps = 60;
    expect(transitionSegment(0, fps)).toEqual({index: 0, local: 0});
    expect(transitionSegment(120, fps)).toEqual({index: 1, local: 0});
    expect(transitionSegment(transitionsDemoFrames(fps) - 1, fps).index).toBe(TRANSITION_KINDS.length - 1);
  });
});
