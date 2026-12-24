import {parseEpisode, type Episode} from '../../engine';

export const SAMPLE_REVEAL_RAW = {
  schema: 1,
  format: 'reveal',
  variant: 'base',
  title: 'Shape & Picture Reveal',
  subtitle: 'Shape, Pixel & Crop Modes',
  levels: [{id: 'states', name: 'US States', timerSec: 6}],
  questions: [
    {
      id: 'q1',
      level: 'states',
      prompt: 'Guess the State by Silhouette',
      answer: 'California',
      data: {mode: 'shape', state: 'California', subtitle: 'Capital: Sacramento'},
    },
    {
      id: 'q2',
      level: 'states',
      prompt: 'Pixel Reveal',
      answer: 'Texas',
      data: {mode: 'pixel', state: 'Texas', subtitle: 'Capital: Austin'},
    },
    {
      id: 'q3',
      level: 'states',
      prompt: 'Zoomed Crop Reveal',
      answer: 'Florida',
      data: {mode: 'crop', state: 'Florida', emojiFill: '🌴', cropFocus: {x: 0.65, y: 0.6, zoom: 2.4}},
    },
  ],
} as const;

export const SAMPLE_REVEAL_EPISODE: Episode = parseEpisode(SAMPLE_REVEAL_RAW);
