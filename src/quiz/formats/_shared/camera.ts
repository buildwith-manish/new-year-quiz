import type {CameraKeyframe} from '../../../kit/camera';
import type {Segment} from '../../engine';
import type {QuizTheme} from '../../theme';

/**
 * A slow camera move for the whole episode: one keyframe per segment, alternating between two poses. The poses are
 * continuous across the cuts (the last pose of a segment is the first of the next), so the picture never jumps, and
 * the zoom never goes below 1, so no edge of the world shows.
 */
export const cameraKeyframes = (segments: readonly Segment[]): CameraKeyframe[] =>
  segments.map((seg, i) => ({
    t: seg.startSec,
    x: i % 2 === 0 ? -30 : 30,
    y: i % 3 === 0 ? 16 : -16,
    scale: i % 2 === 0 ? 1 : 1.02,
    ease: 'ios',
  }));

/**
 * The kit theme for a level's backdrop: the quiz theme with every accent tint replaced by the level's accent, so the
 * kit's atmosphere follows the episode's levels.
 */
export const atmosphereTheme = (theme: QuizTheme, accent: string): QuizTheme => ({
  ...theme,
  colors: {
    ...theme.colors,
    accent,
    tint: {a: accent, b: accent, c: accent, d: accent},
  },
});
