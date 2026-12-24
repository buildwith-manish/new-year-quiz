# scripts/sfx

`report_cues.mjs`: what plays when, and how far the voice ducks it, for ANY episode file.

```
node --import tsx scripts/sfx/report_cues.mjs <episode.json> [--seed N] [--fps N] [--depth DB] [--margin DB] [--no-voice] [--formats DIR] [--bonus DIR] [--json] [--strict]
```

The episode is parsed by the real engine schema with the on-disk format and bonus registries (so a bad episode fails as it would in a render), its timeline is built, the timeline's sound cues go
through `soundCuesToSfx` (`src/quiz/sound`), `resolveCues` (`src/kit/audio`) picks variants and applies the polyphony limits with the EffectsLayer's seed, and every resolved cue is measured with the kit's own
`sfxGainAt` against the synthetic voice envelope the EffectsLayer builds from `Timeline.voice`. The report has:

1. the kit's `formatCueTable` (time, frame, end, sound, pan, gain, dropped cues with reasons);
2. a duck table: base gain, duck at the start, final gain at the start and its minimum over the cue (dB), and notes (`under voice`, `ceiling`, `starts with <clip>`, `over <clip>`);
3. checks: voice clips that overlap, SFX that start within 0.1 s of a voice clip start, SFX that start under speech, SFX held down by the voice ceiling, dropped cues.

`--strict` exits 1 on a dropped cue, a voice overlap, or an SFX that starts with a voice clip. `--json` prints the same data for tooling. It writes nothing and changes no episode.

`fixtures/voiced-episode.json` is a small synthetic episode (3 questions, 15 voice clips, `reveal` format) used by `src/quiz/sound/cueReport.test.ts`.

## How it generalises christmas-quiz's build_xmas_duck.ts
That script is two things: it bakes a duck envelope file from one video's clip list and cue lists, and it prints checks. Only the checks are generalised. They now read the engine timeline instead of
`voiceTimeline.ts`, `sfxCues.ts` and `timings.csv`. No envelope is baked: the sound layer computes the duck from `Timeline.voice` at render time, so there is nothing to keep in step.
Not carried over: the music duck keyframes and the licence-text copy (see `MusicLayer`, which needs a licence note, and `scripts/music`'s manifest).

## Limits
The voice level is an assumption (`ASSUMED_VOICE_DB`, the level `scripts/voice/master_voice.py` masters to), not a measurement of the clips, so the ceiling figures are only as good as that. Nothing here has been listened to.
