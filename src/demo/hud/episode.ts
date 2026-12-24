/** Demo content for the HUD demo. Demo data only: the components never contain any of it. Times are seconds. */
export const HUD_DEMO = {
  brand: {quiz: 'QUIZ', matrix: 'MATRIX'},
  score: {from: 11, to: 14, total: 30, at: 3},
  pointsPill: {starts: [1, 2.2, 3.4, 4.6, 5.8], end: 7},
  dots: {total: 30, index: 17},
  lives: {count: 3, label: '3 LIVES', at: 0.3},
  chips: [{text: 'RULE ONE'}, {text: 'RULE TWO'}, {text: 'RULE THREE'}],
  pills: {streak: {lead: '5', text: 'IN A ROW'}, badge: {text: 'SPOILER'}, fast: {text: 'FASTEST'}},
  card: {label: 'DID YOU KNOW', text: 'A demo fact sits here, from the episode file.'},
  banner: {title: 'New message'},
  reminder: {text: 'Still there?'},
  lock: {appName: 'DEMO APP', title: 'Demo notification', body: 'Body text from the episode file', timeLabel: 'now'},
  source: 'Source: demo file',
  duration: 12,
} as const;
