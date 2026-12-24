import type {Question} from '../../../engine';
import type {QuizTheme} from '../../../theme';

export const LOOK_NAMES = ['messages', 'maps', 'photos', 'safari', 'control-center'] as const;
export type LookName = (typeof LOOK_NAMES)[number];

export type QuestionLookProps = {
  theme: QuizTheme;
  question: Question;
  accent: string;
  /** Current scene time in seconds. */
  t: number;
  /** Whether the correct answer is revealed. */
  revealed: boolean;
  /** Optional children (e.g. choice chips or timer) rendered inside/under the look frame. */
  children?: React.ReactNode;
};

export const resolveLookName = (q: Question): LookName | undefined => {
  const raw = (q.data as Record<string, unknown> | undefined)?.look;
  if (typeof raw === 'string' && (LOOK_NAMES as readonly string[]).includes(raw)) {
    return raw as LookName;
  }
  return undefined;
};
