/**
 * A `VoEnvelope` (src/kit/audio/ducking.ts) built from the engine's voice cue timeline instead of measured audio.
 *
 * The reference repos bake a duck envelope from clip start/length (nfl `Audio.tsx`'s `duck()`, christmas
 * `scripts/build_xmas_duck.ts`'s keyframes): generalised here as a pure function of `Timeline.voice`, which already
 * has every clip's frame range before render, so nothing needs to be baked to a file. "Speaking" is modelled as a
 * flat `ASSUMED_VOICE_DB` for the span of each cue and silence between them; `src/kit/audio/ducking.ts`'s
 * `createDuck` then does the real attack/release/hold smoothing on that shape, and `mix.ts`'s "never louder than the
 * voice" ceiling compares SFX against the same assumed level. Keep `ASSUMED_VOICE_DB` equal to the target
 * `scripts/voice/master_voice.py` masters every clip to, so the assumption matches the clips actually played.
 */
import {dbToGain, type VoEnvelope} from '../../kit/audio';
import type {VoiceCue} from '../engine';

/** Plain RMS (dBFS) that scripts/voice/master_voice.py masters every voice clip to. Keep the two in sync. */
export const ASSUMED_VOICE_DB = -18;

/** Grid of the synthetic envelope (kit's `VoEnvelope.hz`); 30 matches `scripts/kit_vo_envelope.py`'s real one. */
export const VOICE_ENVELOPE_HZ = 30;

export type VoiceEnvelopeOptions = {
  /** Samples per second. Default {@link VOICE_ENVELOPE_HZ}. */
  hz?: number;
  /** Assumed speaking level, dB. Default {@link ASSUMED_VOICE_DB}. */
  levelDb?: number;
};

/**
 * A `VoEnvelope` that is `levelDb` while any `voice` cue covers a sample and silent otherwise.
 * @example const env = buildVoiceEnvelope(timeline.voice, timeline.fps, timeline.totalFrames);
 */
export const buildVoiceEnvelope = (voice: readonly VoiceCue[], fps: number, totalFrames: number, opts: VoiceEnvelopeOptions = {}): VoEnvelope => {
  const hz = opts.hz ?? VOICE_ENVELOPE_HZ;
  const level = dbToGain(opts.levelDb ?? ASSUMED_VOICE_DB);
  const totalSec = totalFrames / fps;
  const n = Math.max(1, Math.ceil(totalSec * hz) + 1);
  const rms = new Array<number>(n).fill(0);
  for (const v of voice) {
    const a = Math.max(0, Math.floor((v.from / fps) * hz));
    const b = Math.min(n, Math.ceil((v.to / fps) * hz));
    for (let i = a; i < b; i++) rms[i] = level;
  }
  return {version: 1, hz, rms, startSeconds: 0, durationSeconds: totalSec, source: 'src/quiz/sound/voiceEnvelope.ts (synthetic, not measured)'};
};
