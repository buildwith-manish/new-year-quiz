/**
 * A voice clip's `id` (engine `VoiceClip`/`VoiceCue`) is just a name; the sound layer never guesses a file from it.
 * `scripts/voice/build_manifest.mjs` is the one place that turns an episode's clip ids into files: it measures every
 * clip with ffprobe, checks it against the episode's declared `sec`, and writes a manifest exactly in this shape to
 * `public/<format>/voiceover/<episode>/manifest.json`. A format loads that JSON and passes it to `SoundLayer`.
 */
export type VoiceManifestEntry = {
  /** Path for `staticFile()`, e.g. "nfl/voiceover/clips/nfl_014.wav". Already resolved: `VoiceLayer` does not prefix it. */
  file: string;
  /** Measured length, seconds. Matches the episode's `VoiceClip.sec` (build_manifest.mjs fails otherwise). */
  sec: number;
};

/** Voice clip id -> where to find it. */
export type VoiceManifest = Record<string, VoiceManifestEntry>;
