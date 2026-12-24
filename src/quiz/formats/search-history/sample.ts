import {parseEpisode, type Episode} from '../../engine';

export const SAMPLE_SEARCH_HISTORY_RAW = {
  schema: 1,
  format: 'search-history',
  variant: 'base',
  title: 'Guess Who Searched This',
  subtitle: 'Historical Figures & Fictional Icons',
  levels: [{id: 'main', name: 'Search Log', timerSec: 8}],
  questions: [
    {
      id: 'q1',
      level: 'main',
      prompt: 'Whose search history is this?',
      answer: 'Isaac Newton',
      data: {
        searches: ['why do apples fall straight down', 'calculus notation vs leibniz', 'prism rainbow indoor setup'],
        hint: '17th-century physicist',
        hintEmoji: '🍎',
        subtitle: '1643–1727',
      },
    },
    {
      id: 'q2',
      level: 'main',
      prompt: 'Whose search history is this?',
      answer: 'Sherlock Holmes',
      data: {
        searches: ['221b baker street rent prices', 'violin strings london', 'how to tell mud types apart'],
        hint: 'Fictional detective',
        hintEmoji: '🔍',
      },
    },
  ],
} as const;

export const SAMPLE_SEARCH_HISTORY_EPISODE: Episode = parseEpisode(SAMPLE_SEARCH_HISTORY_RAW);
