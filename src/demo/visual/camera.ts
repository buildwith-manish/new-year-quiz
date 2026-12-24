import {lookAt} from '../../kit/camera';
import {cameraMovePlan, type CameraKeyframe} from '../../kit/camera';
import type {Canvas} from '../../kit/tokens';
import type {Rect} from '../../kit/transitions';

/** Camera demo timeline, seconds: slow push in, short hold, punch in on the number panel, hold, release. */
export const CAMERA_TIMES = {pushStart: 0.6, pushEnd: 4.6, punchStart: 5.2, punchEnd: 5.75, holdEnd: 7.6, releaseEnd: 8.6, total: 10} as const;

/** Zoom of the punch in. */
export const PUNCH_ZOOM = 1.35;
/** Spring response of the punch, seconds: short and crisp, no bounce. */
export const PUNCH_RESPONSE = 0.4;

/**
 * Camera pose that punches in on `rect`, kept inside the canvas: the picture is the world, so the view may not look
 * further than `W (1 - 1/zoom) / 2` from the centre or the edge of the backdrop would show. Pure.
 */
export const punchPose = (canvas: Canvas, rect: Rect, zoom: number = PUNCH_ZOOM): {x: number; y: number; scale: number} => {
  const p = lookAt(rect, {canvas, zoom});
  const lim = (size: number) => (size * (1 - 1 / zoom)) / 2;
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return {x: clamp(p.x, lim(canvas.width)), y: clamp(p.y, lim(canvas.height)), scale: zoom};
};

/**
 * Keyframes of the demo: the kit's `slowPush` plan, then a spring punch in, a hold and an eased release. `ease` on a
 * keyframe is the easing of the segment that leaves it.
 */
export const cameraKeyframes = (canvas: Canvas, target: Rect): CameraKeyframe[] => {
  const T = CAMERA_TIMES;
  const push = cameraMovePlan('slowPush', T.pushStart, T.pushEnd, canvas.width).keyframes;
  const pushScale = push[push.length - 1].scale ?? 1;
  const punch = punchPose(canvas, target);
  return [
    {t: 0},
    ...push,
    {t: T.punchStart, scale: pushScale, ease: 'spring', response: PUNCH_RESPONSE},
    {t: T.punchEnd, ...punch, ease: 'ios'},
    {t: T.holdEnd, ...punch, ease: 'ios'},
    {t: T.releaseEnd, x: 0, y: 0, scale: 1},
    {t: T.total},
  ];
};

/** Which move is on screen at `seconds`. */
export const cameraPhase = (seconds: number): 'push' | 'punch' | 'hold' | 'release' | null => {
  const T = CAMERA_TIMES;
  if (seconds >= T.pushStart && seconds < T.pushEnd) return 'push';
  if (seconds >= T.punchStart && seconds < T.punchEnd) return 'punch';
  if (seconds >= T.punchEnd && seconds < T.holdEnd) return 'hold';
  if (seconds >= T.holdEnd && seconds < T.releaseEnd) return 'release';
  return null;
};
