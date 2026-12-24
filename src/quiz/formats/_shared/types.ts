import type {ComponentType} from 'react';
import type {BonusTypeManifest, Episode, FormatManifest, Question, QuestionPhases, Registry} from '../../engine';
import type {MusicBedSpec, SfxTheme, VoiceManifest} from '../../sound';
import type {QuizTheme} from '../../theme';

/**
 * What a format's own round scene receives. The shared player owns the episode: the segments, the phases, the sound
 * and the transitions. A format only draws its round.
 */
export type RoundProps = {
  theme: QuizTheme;
  /** The question being played. */
  question: Question;
  /** The level the question belongs to (the episode's level id). */
  level: string;
  /** The level's accent colour. */
  accent: string;
  /** Local frame of the question segment (0 at its first frame). */
  frame: number;
  /** Length of the question segment, seconds. */
  dur: number;
  /** The phase on screen: 'intro', 'read', 'timer', 'hold', 'reveal' or 'dyk'. */
  phase: string;
  /** The phase ranges, relative to the segment (frames). */
  phases: QuestionPhases;
  /** The countdown's length, seconds. */
  timerSec: number;
  /** Seconds left on the countdown (0 outside the timer phase). */
  remaining: number;
  /** True from the reveal on (the answer is known). */
  revealed: boolean;
  /** Questions in the episode. */
  totalQuestions: number;
  /** The question's number in the episode (1-based). */
  number: number;
};

/** Props of the shared episode player. */
export type SharedPlayerProps = {
  /** The episode to play. Its `copy` holds every word on screen. */
  episode: Episode;
  /** The format manifest (timings, segment toggles, part rule). Optional: the episode's own values are used. */
  format?: FormatManifest;
  /** Which part of the episode to play (0 = the whole episode). */
  part?: number;
  /** Seconds of the episode a preview composition shows. */
  previewSec?: number;
  /** Voice clips (id -> file) for the sound layer. Missing clips are skipped, never thrown. */
  voiceManifest?: VoiceManifest;
  /** A licensed music bed. Null: no music. */
  music?: MusicBedSpec | null;
  /** SFX theme overrides. */
  sfxTheme?: Partial<SfxTheme>;
  /** The format's own round scene. Without one the shared default round is drawn. */
  renderRound?: ComponentType<RoundProps>;
  /** Bonus type manifests. Default: the registry the bundle discovers. */
  bonusTypes?: Registry<BonusTypeManifest>;
};
