import {parseEpisode, type Episode} from '../../engine';

export const SAMPLE_FORBIDDEN_ANSWER_RAW = {
  schema: 1,
  format: 'forbidden-answer',
  variant: 'dontsay',
  title: "Don't Say the Same Thing",
  subtitle: 'Avoid the Locked Answer',
  levels: [{id: 'round1', name: 'Warm Up', timerSec: 5}],
  questions: [
    {
      id: 'q1',
      level: 'round1',
      prompt: 'Name a primary colour',
      answer: 'Blue',
      data: {exclusions: ['Red'], hearts: 3},
    },
    {
      id: 'q2',
      level: 'round1',
      prompt: 'Name a fruit',
      answer: 'Apple',
      data: {exclusions: ['Banana', 'Orange'], hearts: 3},
    },
  ],
} as const;

export const SAMPLE_FORBIDDEN_ANSWER_EPISODE: Episode = parseEpisode(SAMPLE_FORBIDDEN_ANSWER_RAW);
