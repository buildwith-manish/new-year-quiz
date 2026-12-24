/**
 * Plays every recorded voice clip of a timeline (generalises dontsay-quiz's `VoiceLayer.tsx`: there, one mount per
 * segment keyed to that format's own `timing.ts`; here, one mount for the whole episode keyed to the engine's
 * `Timeline.voice`, which already carries every clip's absolute frame range and `id`). The only source of *when* a
 * clip starts is `timeline.voice`; the only source of *which file* is the `VoiceManifest` a format loads from
 * `scripts/voice/build_manifest.mjs`'s output. A clip missing from the manifest is skipped, not thrown: the build
 * script is where a missing clip is a hard failure, with the episode and clip id named.
 */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import type {VoiceCue} from '../engine';
import type {VoiceManifest} from './types';

export type VoiceLayerProps = {
  voice: readonly VoiceCue[];
  manifest: VoiceManifest;
  /** Linear gain on every clip. Default 1 (clips are already mastered to one loudness). */
  volume?: number;
};

export const VoiceLayer: React.FC<VoiceLayerProps> = ({voice, manifest, volume = 1}) => (
  <>
    {voice.map((v) => {
      const entry = manifest[v.id];
      if (!entry) return null;
      return (
        <Sequence key={`${v.id}-${v.from}`} from={v.from} durationInFrames={Math.max(1, v.to - v.from)} layout="none" name={`voice ${v.slot}`}>
          <Audio src={staticFile(entry.file)} volume={volume} />
        </Sequence>
      );
    })}
  </>
);
