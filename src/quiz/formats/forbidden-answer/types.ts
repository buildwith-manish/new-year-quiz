import type {Question} from '../../engine';

export type ForbiddenAnswerData = {
  /** Extra forbidden/excluded answers shown as chips before the timer starts. */
  exclusions: string[];
  /** Number of hearts/lives displayed in the HUD (default 3). */
  hearts: number;
  /** Optional subtitle/quip shown on the result beat. */
  resultNote?: string;
};

export const parseForbiddenAnswerData = (q: Question): ForbiddenAnswerData => {
  const raw = (q.data ?? {}) as Record<string, unknown>;
  const exclusions = Array.isArray(raw.exclusions)
    ? raw.exclusions.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];
  const hearts = typeof raw.hearts === 'number' && raw.hearts >= 0 ? Math.round(raw.hearts) : 3;

  return {
    exclusions,
    hearts,
    resultNote: typeof raw.resultNote === 'string' ? raw.resultNote : undefined,
  };
};
