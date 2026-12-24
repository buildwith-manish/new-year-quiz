/**
 * Demo content for the foundation screen. It is demo data only: the theme and the kit never contain any of it.
 * Level names are display text, so they live here and not in a variant (variants only know level ids).
 */
export interface FoundationContent {
  levelNames: readonly string[];
  hud: {counterIndex: number; counterTotal: number};
  label: string;
  question: string;
  hint: string;
  timerSeconds: number;
  answers: readonly string[];
  footer: string;
}

export const DEMO_CONTENT: FoundationContent = {
  levelNames: ['Level one', 'Level two', 'Level three', 'Level four', 'Level five'],
  hud: {counterIndex: 7, counterTotal: 45},
  label: 'Question',
  question: 'Which of these is the odd one out?',
  hint: 'Demo text for the foundation screen',
  timerSeconds: 8,
  answers: ['First answer', 'Second answer', 'Third answer'],
  footer: 'Same screen, every variant',
};
