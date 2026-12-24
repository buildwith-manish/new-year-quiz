/**
 * Demo content and timing for the visual-motion demo. Demo data only: the kit and the theme never contain any of it.
 * All times are seconds.
 */
export interface VisualContent {
  label: string;
  question: string;
  hint: string;
  /** The number card shows one of these per scene (they alternate, so numberMorph has something to count). */
  numbers: readonly number[];
  answers: readonly string[];
  captions: {push: string; punch: string; hold: string; release: string};
  finish: {off: string; on: string};
}

export const VISUAL_CONTENT: VisualContent = {
  label: 'Question',
  question: 'Which of these is the odd one out?',
  hint: 'Demo text for the visual motion demo',
  numbers: [12, 87],
  answers: ['First answer', 'Second answer', 'Third answer'],
  captions: {push: 'Push in', punch: 'Punch in', hold: 'Hold', release: 'Release'},
  finish: {off: 'Dither off', on: 'Banding-safe'},
};

/** Transition demo: each segment holds a scene, then runs one transition into the next. */
export const TRANSITION_TIMING = {hold: 1.2, duration: 0.8, tail: 1.0} as const;

/** Finish demo length. */
export const FINISH_SECONDS = 3;
