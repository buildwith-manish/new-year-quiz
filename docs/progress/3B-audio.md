# Task 3B Audio

## Copied (ios-motion-kit main, commit abd5035)
- `src/kit/audio`: CueTrack, MusicBed, cues, ducking, families, mix, motionCues, prng, sfx-manifest.json, README,
  index, pitchedCue.test.ts. Imports only `kit/motion`.
- `public/kit/sfx`: tick, number-tick, tap, pop, whoosh-soft, whoosh-fast, swipe, rise, chime-success, soft-warn,
  impact-soft, brand-chime.
- `scripts/kit_make_sfx.py`, `scripts/kit_make_music.py`, `scripts/sfx_key.py`.

## Size (`public/kit/sfx`)
| Set | WAV files | Bytes | MiB |
| --- | --- | --- | --- |
| 12 families x 3 variants x (centre, L, R) | 108 | 11,160,432 | 10.64 |
| pitched notes (number-tick, tick, pop) x 12 x (centre, L, R) | 108 | 2,147,472 | 2.05 |
| all, with manifest.json | 216 | 13,335,952 | 12.72 |

## Changes against the source
- `slide` and `fall` removed from the generator, `families.ts` and the manifest.
- `eventSfx.ts` not copied and not exported: it needs `kit/timing` (not owned) and nothing here imports it.
- README trimmed to what exists here. Added `sfxFiles.test.ts`.
- Not copied: SFX report/check scripts, `kit_vo_envelope.py`, sfx workflows, music WAV (`public/kit/music` not owned;
  `kit_make_music.py` would write it).

## Licence
Every sound is synthesised from scratch by `kit_make_sfx.py` (sines, FM, filtered noise; nothing sampled), from the
owner's own ios-motion-kit. That repo has no LICENSE file. No third-party audio or other assets were copied.

## Verified
- Trimmed generator (numpy 2.5.3, scipy 1.18.1) reproduces all 216 WAVs byte for byte against the source.
- typecheck, unit tests; `ChristmasMovie` thumbnail renders.
- `AudioDemo` rendered (2560x1440, 60 fps, 11 s); audio onsets checked numerically at the cue times, peak -13.9 dBFS.
- Not verified: nobody has listened to the sounds or the mix. Ducking and MusicBed are not exercised by the demo.

## Demo
`src/demo/audio`, composition `AudioDemo`: tick once per second, warning (soft-warn + rising pitched ticks) for the
last 3 s, reveal (rise, impact-soft, chime-success). Content and timing are in `episode.ts`.
`npx remotion render src/index.ts AudioDemo out/audio-demo.mp4`

## Note for others
`GuessTheWord` thumbnail does not render: `public/thumbs/guess-the-word/1.png` and `2.png` are not in the repo
(only `.gitkeep`). Not owned by this task.
