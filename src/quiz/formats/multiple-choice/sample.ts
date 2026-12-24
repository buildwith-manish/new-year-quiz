import {parseEpisode, type Episode} from '../../engine';
import type {ParsedEpisode} from '../../engine/schema';

/**
 * The sample episode: five multiple-choice questions in two levels, with every word the video shows in the episode's
 * `copy` (the rules sheet, the rank names and ranges, the outro lines and the reminder).
 */
export const SAMPLE_MULTIPLE_CHOICE_RAW = {
  schema: 1,
  format: 'multiple-choice',
  variant: 'base',
  title: 'Quick Pick Quiz',
  subtitle: 'Five questions, one right answer',
  levels: [
    {id: 'warmup', name: 'Warm Up', timerSec: 8},
    {id: 'main', name: 'Main Round', timerSec: 7},
  ],
  questions: [
    {
      id: 'q1',
      level: 'warmup',
      prompt: 'Which planet is known as the Red Planet?',
      options: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
      answer: 'Mars',
      didYouKnow: 'Iron oxide dust gives Mars its red colour.',
      data: {look: 'control-center'},
    },
    {
      id: 'q2',
      level: 'warmup',
      prompt: 'How many sides does a hexagon have?',
      options: ['Five', 'Six', 'Seven', 'Eight'],
      answer: 'Six',
      data: {look: 'messages', sender: 'Quiz Host'},
    },
    {
      id: 'q3',
      level: 'main',
      prompt: 'Which ocean is the largest on Earth?',
      options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
      answer: 'Pacific',
      didYouKnow: 'The Pacific covers about a third of the planet surface.',
      data: {look: 'maps', locationLabel: 'Pacific Ocean'},
    },
    {
      id: 'q4',
      level: 'main',
      prompt: 'Who wrote Pride and Prejudice?',
      options: ['Jane Austen', 'Mary Shelley', 'Emily Bronte', 'George Eliot'],
      answer: 'Jane Austen',
      data: {look: 'photos', photoMeta: 'Library · Shelf 3'},
    },
    {
      id: 'q5',
      level: 'main',
      prompt: 'What is the chemical symbol for gold?',
      options: ['Ag', 'Au', 'Gd', 'Go'],
      answer: 'Au',
      data: {look: 'safari', url: 'quiz.example.org/elements'},
    },
  ],
  copy: {
    hook: {
      eyebrow: 'Quiz Matrix',
      facts: ['5 questions', '2 rounds'],
    },
    rules: {
      heading: 'How to Play',
      note: 'Say your answer out loud before the countdown ends.',
      rows: [
        {icon: 'rule', label: 'Pick', value: 'Four options each'},
        {icon: 'timer', label: 'Clock', value: 'Answer before zero'},
        {icon: 'points', label: 'Points', value: 'One per answer'},
      ],
    },
    levelCards: {
      warmup: {subtitle: 'The first two questions'},
      main: {subtitle: 'The last three questions'},
    },
    scoreCards: {
      warmup: {heading: 'Warm Up Complete', line: 'Half of the episode is played.'},
      main: {heading: 'Main Round Complete', line: 'Every question has been played.'},
    },
    scoreboard: {
      heading: 'Final Rank',
      footer: 'The rank is the number of correct answers.',
      ranks: [
        {name: 'Quiz Master', range: '5'},
        {name: 'Sharp Shooter', range: '3-4'},
        {name: 'Rookie', range: '1-2'},
        {name: 'Spectator', range: '0'},
      ],
    },
    outro: {
      eyebrow: 'That is the episode',
      headline: 'Quick Pick Quiz',
      lines: [
        {text: 'Comment your score below', at: 0.4, icon: 'comment'},
        {text: 'Subscribe for a new quiz every week', at: 1.2, icon: 'bell'},
      ],
    },
    reminder: {
      text: 'Subscribe for a new quiz every week',
      lead: '🔔',
      variant: 'banner',
      atSec: 12,
      durSec: 2.5,
    },
  },
} as const;

export const SAMPLE_MULTIPLE_CHOICE_EPISODE: Episode = parseEpisode(SAMPLE_MULTIPLE_CHOICE_RAW);

/** The sample episode with its copy (the `Episode` type does not carry `copy` yet). */
export const SAMPLE_MULTIPLE_CHOICE_EPISODE_WITH_COPY = SAMPLE_MULTIPLE_CHOICE_EPISODE as ParsedEpisode;
