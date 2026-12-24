import type {Question} from '../../engine';

export type ClueCardData = {
  /** Progressive clues shown one by one on the card (hardest -> easiest). */
  clues: string[];
  /** Card header category / tag (e.g. "Geography", "Music", "History"). */
  category: string;
  /** Optional short badge in the top-right of the card (e.g. "5 PTS"). */
  badge?: string;
  /** Optional subtitle shown with the answer on reveal. */
  subtitle?: string;
  /** Optional custom card accent hex colour (overrides level accent). */
  cardAccent?: string;
};

export const parseClueCardData = (q: Question): ClueCardData => {
  const raw = (q.data ?? {}) as Record<string, unknown>;
  const clues = Array.isArray(raw.clues)
    ? raw.clues.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
    : [];

  return {
    clues: clues.length > 0 ? clues : [q.prompt],
    category: typeof raw.category === 'string' && raw.category.trim() ? raw.category : 'Clue Card',
    badge: typeof raw.badge === 'string' ? raw.badge : undefined,
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : undefined,
    cardAccent: typeof raw.cardAccent === 'string' ? raw.cardAccent : undefined,
  };
};
