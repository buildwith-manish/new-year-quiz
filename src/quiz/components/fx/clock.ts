import {useCurrentFrame} from 'remotion';
import type {QuizTheme} from '../../theme';
import {refScale} from '../../theme';

/** Frame and seconds for one fx component. Pass `frame` to draw a fixed frame instead of the current one. */
export interface FxClock {
  frame: number;
  seconds: number;
  fps: number;
  /** Screen px per 1280x720 reference unit. */
  u: number;
}

/** Pure form: no hooks. */
export const fxClockAt = (theme: Pick<QuizTheme, 'canvas'>, frame: number): FxClock => ({
  frame,
  fps: theme.canvas.fps,
  seconds: frame / theme.canvas.fps,
  u: refScale(theme.canvas),
});

/** Hook form: the current Remotion frame unless `frame` is given. */
export const useFxClock = (theme: Pick<QuizTheme, 'canvas'>, frame?: number): FxClock => {
  const current = useCurrentFrame();
  return fxClockAt(theme, frame ?? current);
};

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
