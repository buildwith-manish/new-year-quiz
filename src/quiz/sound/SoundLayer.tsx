/**
 * The whole audio layer for one episode: voice clips, SFX cues from the engine's timeline, and an optional music bed,
 * mixed together (voice drives the duck/ceiling of both). Mount once per composition, at frame 0 (the `Timeline`'s
 * frames are already absolute). Nothing here is video-specific: a format supplies `timeline` (from
 * `src/quiz/engine`), a `VoiceManifest` (from `scripts/voice/build_manifest.mjs`'s output) and, optionally, a
 * `MusicBedSpec` and theme overrides.
 */
import React from 'react';
import type {Timeline} from '../engine';
import type {SfxTheme} from './cueSfx';
import {EffectsLayer, type EffectsLayerProps} from './EffectsLayer';
import {MusicLayer, type MusicBedSpec} from './MusicLayer';
import {VoiceLayer} from './VoiceLayer';
import type {VoiceManifest} from './types';

export type SoundLayerProps = {
  timeline: Timeline;
  manifest: VoiceManifest;
  voiceVolume?: number;
  music?: MusicBedSpec | null;
  sfxTheme?: Partial<SfxTheme>;
  seed?: number;
  duckVoice?: boolean;
  mix?: EffectsLayerProps['mix'];
};

export const SoundLayer: React.FC<SoundLayerProps> = ({timeline, manifest, voiceVolume, music, sfxTheme, seed, duckVoice, mix}) => (
  <>
    <VoiceLayer voice={timeline.voice} manifest={manifest} volume={voiceVolume} />
    <EffectsLayer sounds={timeline.sounds} voice={timeline.voice} fps={timeline.fps} totalFrames={timeline.totalFrames} theme={sfxTheme} seed={seed} duckVoice={duckVoice} mix={mix} />
    <MusicLayer bed={music} voice={timeline.voice} fps={timeline.fps} totalFrames={timeline.totalFrames} />
  </>
);
