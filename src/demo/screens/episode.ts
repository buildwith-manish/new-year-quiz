/** Invented demo content for the standard screens. Nothing here is real episode data. */
export const SCREENS_DEMO = {
  seconds: 3,
  hook: {
    title: 'Name That Thing',
    subtitle: 'A demo episode',
    eyebrow: 'Season 1 · Episode 1',
    facts: ['30 questions', '150 points'],
    notification: {appName: 'Quiz', title: 'Ready to play?', body: 'Thirty questions, three levels.', timeLabel: 'now'},
  },
  rules: {
    eyebrow: 'Level 1',
    heading: 'How it works',
    rows: [
      {icon: 'rule' as const, label: 'Rule', value: 'Answer fast'},
      {icon: 'timer' as const, label: 'Timer', value: '10 s'},
      {icon: 'hearts' as const, label: 'Hearts', value: '3'},
    ],
    note: 'Wrong answers cost a heart.',
  },
  level: {title: 'Level 2', subtitle: 'Getting harder', badge: '2'},
  score: {
    played: 20,
    total: 30,
    heading: 'Score check',
    line: 'Twenty down, ten to go.',
    levels: [
      {level: 0, name: 'Level 1', done: 10, total: 10},
      {level: 1, name: 'Level 2', done: 10, total: 10},
      {level: 2, name: 'Level 3', done: 0, total: 10},
    ],
  },
  board: {
    heading: 'How did you do?',
    footer: 'Comment your score out of 30',
    ranks: [
      {name: 'Legend', range: '27-30'},
      {name: 'Expert', range: '21-26'},
      {name: 'Good', range: '13-20'},
      {name: 'Beginner', range: '6-12'},
      {name: 'Keep going', range: '0-5'},
    ],
    levels: [
      {level: 0, done: 10, total: 10},
      {level: 1, done: 10, total: 10},
      {level: 2, done: 10, total: 10},
    ],
  },
  reminder: {text: 'Enjoying this? Subscribe'},
  end: {
    eyebrow: 'Comment below',
    headline: 'Your score out of 30',
    slotLabel: 'Watch next',
    lines: [
      {text: 'Tell us your score in the comments.', at: 0.5},
      {text: 'Which one was hardest?', at: 1},
      {text: 'Subscribe for the next episode.', at: 1.5},
    ],
  },
  wipe: {fromLevel: 0, toLevel: 1, wipeSec: 1.6},
  bonus: {label: 'BONUS', condition: 'Get it right to keep your streak', mechanic: 'Invented demo round'},
} as const;
