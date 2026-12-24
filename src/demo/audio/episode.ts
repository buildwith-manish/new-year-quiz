import type {VariantName} from '../../quiz/theme';

/** Demo content and timing (seconds) for the audio demo. Everything video-specific lives here. */
export interface AudioEpisode {
  variant: VariantName;
  level: number;
  /** Cue variant seed. */
  seed: number;
  label: string;
  question: string;
  answer: string;
  /** Caption under the timer for each phase. */
  captions: {ready: string; tick: string; warning: string; reveal: string};
  introAt: number;
  countdownAt: number;
  countdownSeconds: number;
  /** The last this-many seconds of the countdown are the warning phase. */
  warnSeconds: number;
  /** How long the answer stays up. */
  holdSeconds: number;
}

export const DEMO_EPISODE: AudioEpisode = {
  variant: 'base',
  level: 1,
  seed: 3,
  label: 'Audio demo',
  question: 'Which planet is known as the red planet?',
  answer: 'Mars',
  captions: {ready: 'Get ready', tick: 'Tick', warning: 'Warning', reveal: 'Reveal'},
  introAt: 0.3,
  countdownAt: 1.5,
  countdownSeconds: 7,
  warnSeconds: 3,
  holdSeconds: 2.5,
};
