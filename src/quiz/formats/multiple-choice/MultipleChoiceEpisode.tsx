import React from 'react';
import type {Episode, FormatManifest} from '../../engine';
import type {VoiceManifest} from '../../sound';
import {SharedEpisodePlayer} from '../_shared';
import {MultipleChoiceRound} from './MultipleChoiceRound';
import manifestJson from './format.json';

export const MULTIPLE_CHOICE_MANIFEST = manifestJson as FormatManifest;

/**
 * The multiple-choice episode: the shared player plays the episode and the format draws only its round (the look
 * frame, the answer chips and the countdown).
 */
export const MultipleChoiceEpisode: React.FC<{
  episode: Episode;
  /** Which part of the episode to play (0 = the whole episode). */
  part?: number;
  /** Seconds of the episode a preview composition shows. */
  previewSec?: number;
  /** Voice clips for the sound layer. */
  voiceManifest?: VoiceManifest;
}> = ({episode, part, previewSec, voiceManifest}) => (
  <SharedEpisodePlayer
    episode={episode}
    format={MULTIPLE_CHOICE_MANIFEST}
    part={part}
    previewSec={previewSec}
    voiceManifest={voiceManifest}
    renderRound={MultipleChoiceRound}
  />
);
