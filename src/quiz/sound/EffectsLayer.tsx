/**
 * One `<CueTrack>` (src/kit/audio/CueTrack.tsx) for the whole episode: every engine `SoundCue` turned into a kit SFX
 * cue (`cueSfx.ts`), ducked under the voice and kept under "never louder than the voice" (src/kit/audio/mix.ts),
 * using the synthetic envelope from `voiceEnvelope.ts`. Generalises nfl `Audio.tsx`'s per-cue SFX track and xmas's
 * baked sound-effect levels: here the duck is computed from `Timeline.voice` at render time, nothing is baked.
 */
import React from 'react';
import {CueTrack, type SfxMix} from '../../kit/audio';
import type {SoundCue, VoiceCue} from '../engine';
import {soundCuesToSfx, type SfxTheme} from './cueSfx';
import {buildVoiceEnvelope} from './voiceEnvelope';

export type EffectsLayerProps = {
  sounds: readonly SoundCue[];
  voice: readonly VoiceCue[];
  fps: number;
  totalFrames: number;
  /** Overrides {@link DEFAULT_SFX_THEME} (cueSfx.ts). */
  theme?: Partial<SfxTheme>;
  /** Seed for deterministic variant/pan selection (CueTrack). Default 1. */
  seed?: number;
  /** false switches off ducking/ceiling against the voice (e.g. a silent-voice preview). Default true. */
  duckVoice?: boolean;
  /** The rest of CueTrack's mix (depth, margins, master gain); `voice` is always {@link buildVoiceEnvelope}'s. */
  mix?: Omit<SfxMix, 'voice'>;
};

export const EffectsLayer: React.FC<EffectsLayerProps> = ({sounds, voice, fps, totalFrames, theme, seed = 1, duckVoice = true, mix}) => {
  const cues = soundCuesToSfx(sounds, fps, theme);
  const env = duckVoice ? buildVoiceEnvelope(voice, fps, totalFrames) : null;
  return <CueTrack cues={cues} fps={fps} seed={seed} mix={{...mix, voice: env}} />;
};
