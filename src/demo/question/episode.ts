/**
 * Demo content for the question parts. Demo data only: no component, theme or kit file contains any of it.
 * The pictures are drawn here as SVG data URIs (our own flat shapes), so the demo needs no image files and no licences.
 */
export interface QuestionDemoContent {
  question: string;
  options: readonly string[];
  /** Index into `options`. */
  answer: number;
  levelIndex: number;
  timerSec: number;
  answerTitle: string;
  badge: string;
  lines: readonly {label: string; text: string}[];
  caption: {name: string; detail: string};
  emoji: readonly string[];
  clueTitle: string;
  clueSegments: number;
  footer: string;
}

export const DEMO: QuestionDemoContent = {
  question: 'Which planet has the shortest day?',
  options: ['Mercury', 'Earth', 'Jupiter', 'Mars'],
  answer: 2,
  levelIndex: 1,
  timerSec: 6,
  answerTitle: 'Jupiter',
  badge: 'Answer',
  lines: [
    {label: 'Day', text: 'about 10 hours'},
    {label: 'Moons', text: '95 known'},
  ],
  caption: {name: 'Jupiter', detail: 'Gas giant'},
  emoji: ['🪐', '⏱️'],
  clueTitle: 'Two Clues, One Answer',
  clueSegments: 6,
  footer: 'Question parts: one timer, chips, reveals and tiles',
};

/** A flat two-tone picture as a data URI. Colours are passed in; nothing here is a brand or a real artwork. */
export const demoPicture = (a: string, b: string, kind: 'landscape' | 'orb' | 'ring'): string => {
  const shapes =
    kind === 'landscape'
      ? `<circle cx="480" cy="130" r="70" fill="${b}"/><path d="M0 400 L220 170 L380 330 L520 220 L900 400 Z" fill="${b}" opacity=".55"/>`
      : kind === 'orb'
        ? `<circle cx="450" cy="300" r="190" fill="${b}"/><circle cx="520" cy="240" r="60" fill="${a}" opacity=".35"/>`
        : `<ellipse cx="450" cy="300" rx="330" ry="70" fill="none" stroke="${b}" stroke-width="26" opacity=".7"/><circle cx="450" cy="300" r="140" fill="${b}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="${a}"/>${shapes}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
