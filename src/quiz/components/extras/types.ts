import type {QuizTheme} from '../../theme';

/** What every extra takes. `frame` is the render frame; `at` is in seconds; positions and sizes are 1280x720 reference units. */
export interface ExtraBase {
  theme: QuizTheme;
  frame: number;
  /** Second the extra starts (it springs in here). */
  at: number;
  /** Accent colour, usually `levelStyle(theme, level).accent`. Default: the primary text colour. */
  accent?: string;
}
