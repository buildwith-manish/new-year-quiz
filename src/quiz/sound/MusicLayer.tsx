/**
 * One looping music bed for the whole episode, ducked under the voice (src/kit/audio/MusicBed.tsx), or nothing when
 * no bed is given. Generalises christmas-quiz's `MUSIC_FILE: string | null` ("a build with music requires licence
 * text") and dontsay-quiz's `MusicBeds.tsx`: here there is one bed (format/episode content picks beds, not this
 * layer), and the licence note is required up front rather than checked by a separate generated file.
 */
import React from 'react';
import {MusicBed} from '../../kit/audio';
import type {VoiceCue} from '../engine';
import {buildVoiceEnvelope} from './voiceEnvelope';

export type MusicBedSpec = {
  /** Path for `staticFile()`, e.g. "quiz/music/base.wav". */
  src: string;
  /**
   * Where this file's licence/credit is recorded (a path, a short note, or the text itself) — never empty. Every
   * asset copied into this kit must have its licence checked (CLAUDE.md); `MusicLayer` enforces that for music beds
   * by refusing to render one without this note, the way christmas-quiz's `Audio.tsx` refuses `MUSIC_FILE` set with
   * no `music-license.md` text.
   */
  licence: string;
  /** Base level, dB. Default 0 (kit's `MusicBed` default: the file is already mixed quiet). */
  gainDb?: number;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
};

export type MusicLayerProps = {
  /** null/undefined: no music bed (voice and SFX only). */
  bed?: MusicBedSpec | null;
  voice: readonly VoiceCue[];
  fps: number;
  totalFrames: number;
};

export const MusicLayer: React.FC<MusicLayerProps> = ({bed, voice, fps, totalFrames}) => {
  if (!bed) return null;
  if (!bed.licence.trim()) {
    throw new Error('MusicLayer: a music bed needs a non-empty "licence" note (see CLAUDE.md: no unlicensed art or music).');
  }
  const env = buildVoiceEnvelope(voice, fps, totalFrames);
  return <MusicBed src={bed.src} fps={fps} gainDb={bed.gainDb} voice={env} fadeInSeconds={bed.fadeInSeconds} fadeOutSeconds={bed.fadeOutSeconds} totalSeconds={totalFrames / fps} />;
};
