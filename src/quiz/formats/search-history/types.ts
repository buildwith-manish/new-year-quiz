import type {Question} from '../../engine';

export type SearchHistoryData = {
  /** Search queries typed one by one. */
  searches: string[];
  /** Optional hint shown partway through the thinking timer. */
  hint?: string;
  /** Optional emoji or category tag for the hint. */
  hintEmoji?: string;
  /** Seconds per character (default 0.055s). */
  secPerChar: number;
  /** Pause in seconds between completed searches (default 0.45s). */
  gapSec: number;
  /** Optional subtitle shown under the revealed answer. */
  subtitle?: string;
};

export const parseSearchHistoryData = (q: Question): SearchHistoryData => {
  const raw = (q.data ?? {}) as Record<string, unknown>;
  const searches = Array.isArray(raw.searches)
    ? raw.searches.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];

  return {
    searches: searches.length > 0 ? searches : [q.prompt],
    hint: typeof raw.hint === 'string' && raw.hint.trim() ? raw.hint : undefined,
    hintEmoji: typeof raw.hintEmoji === 'string' ? raw.hintEmoji : undefined,
    secPerChar: typeof raw.secPerChar === 'number' && raw.secPerChar > 0 ? raw.secPerChar : 0.055,
    gapSec: typeof raw.gapSec === 'number' && raw.gapSec >= 0 ? raw.gapSec : 0.45,
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : undefined,
  };
};
