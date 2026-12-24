/**
 * Motion of the extras. Everything is the motion kit's iOS spring and ease, in SECONDS; a component turns its render
 * frame into seconds with `timeOf(theme, frame)`. No guess-the-word spring configs are used.
 */
import type {CSSProperties} from 'react';
import {SPRING, enter, enterStyle, iosEase, iosSpring} from '../../../kit/motion';
import {unit} from '../../../kit/tokens';
import type {QuizTheme} from '../../theme';
import {clamp01} from './util';

/** Seconds on the canvas clock for a render frame. */
export const timeOf = (theme: QuizTheme, frame: number): number => frame / theme.canvas.fps;

/** Spring response and bounce of the two entrance feels the extras use. */
export const EXTRA_MOTION = {
  /** Cards, chips, tiles: critically damped, no overshoot. */
  snappy: {response: SPRING.SNAPPY},
  /** Small hits that land with a restrained overshoot (cards that "pop", pins). */
  bouncy: {response: SPRING.SMOOTH, bounce: 0.3},
  /** Spring-out length of every extra, seconds. */
  outSeconds: 0.3,
  /** Default time on screen of a windowed extra, seconds. */
  defaultSeconds: 2.5,
  /** Seconds a timeline line takes to draw. */
  lineSeconds: 0.6,
} as const;

/** 0..1 critically damped spring that starts at `at` seconds. */
export const snap = (t: number, at: number): number => iosSpring(t - at, EXTRA_MOTION.snappy.response);

/** 0..~1.1 spring with a restrained overshoot that starts at `at` seconds. */
export const pop = (t: number, at: number): number => iosSpring(t - at, EXTRA_MOTION.bouncy.response, {bounce: EXTRA_MOTION.bouncy.bounce});

/**
 * 0..1 presence of a piece that springs in at `at`, holds, and springs out over the last `outSeconds` of `dur`. The out
 * spring has response `0.6 * outSeconds`, so it has fully settled (under 0.1% left) when the window ends: no pop-off.
 */
export const presence = (t: number, at: number, dur: number, outSeconds: number = EXTRA_MOTION.outSeconds): number =>
  snap(t, at) * (1 - iosSpring(t - (at + dur - outSeconds), outSeconds * 0.6));

/** Fixed-duration move 0..1 on the iOS ease. */
export const easeIn01 = (t: number, at: number, dur: number): number => iosEase(clamp01(dur > 0 ? (t - at) / dur : 1));

/**
 * Window of an extra that springs in at `at` and springs out before `at + dur`. `visible` is false outside
 * [at, at + dur); `p` is the in/out presence; `pop` is the entrance with overshoot; `s` is seconds since `at`.
 */
export const extraWindow = (t: number, at: number, dur: number = EXTRA_MOTION.defaultSeconds) => ({
  dur,
  s: t - at,
  visible: t >= at && t < at + dur,
  p: presence(t, at, dur),
  pop: pop(t, at),
});

/** The kit's standard enter as an inline style, scaled from kit design px to the canvas. */
export const appear = (theme: QuizTheme, t: number, at: number, response: number = SPRING.SMOOTH): CSSProperties => {
  const k = unit(theme);
  const s = enter(t, at, response, theme.canvas.fps);
  return enterStyle({...s, y: s.y * k, blur: s.blur * k});
};
