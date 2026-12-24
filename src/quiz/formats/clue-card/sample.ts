import {parseEpisode, type Episode} from '../../engine';

export const SAMPLE_CLUE_CARD_RAW = {
  schema: 1,
  format: 'clue-card',
  variant: 'nfl',
  title: 'Guess From the Clue Card',
  subtitle: 'World Landmarks & Inventors',
  levels: [{id: 'easy', name: 'Opening Deck', timerSec: 7}],
  questions: [
    {
      id: 'q1',
      level: 'easy',
      prompt: 'Guess the Landmark',
      answer: 'Eiffel Tower',
      data: {
        category: 'Landmark',
        badge: 'CARD 01',
        clues: ['Built for a 1889 World Fair', 'Originally criticized by local artists', 'Stands 330 meters tall in Paris'],
        subtitle: 'Paris, France',
      },
    },
    {
      id: 'q2',
      level: 'easy',
      prompt: 'Guess the Inventor',
      answer: 'Marie Curie',
      data: {
        category: 'Science',
        badge: 'CARD 02',
        clues: ['Born in Warsaw in 1867', 'Coined the term radioactivity', 'First person to win two Nobel Prizes'],
      },
    },
  ],
} as const;

export const SAMPLE_CLUE_CARD_EPISODE: Episode = parseEpisode(SAMPLE_CLUE_CARD_RAW);
