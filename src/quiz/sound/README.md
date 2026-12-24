# src/quiz/sound

One audio layer, built from the engine's timeline (`src/quiz/engine`) and the kit's audio primitives
(`src/kit/audio`). Nothing here names a title, a question, a colour, or any other video-specific literal: a format
supplies an episode, a `VoiceManifest` (built by `scripts/voice`) and, optionally, a licensed music bed and theme
overrides.

## Pieces

| File | What |
| --- | --- |
| `voiceEnvelope.ts` | A synthetic `VoEnvelope` (kit/audio's ducking input) built straight from `Timeline.voice`: speaking at a fixed assumed level for each clip's frame range, silent otherwise. No audio analysis, no baked file — the timeline already knows every clip's frame range before render. |
| `cueSfx.ts` | `SoundCue[]` (engine) -> `Cue[]` (kit). One themed family per simple cue kind; `tick`/`urgentTick` climb the pitched set as a countdown gets urgent; `reveal` becomes a timed rise + hit + chime. |
| `VoiceLayer.tsx` | Mounts every voice clip from `Timeline.voice` at its own frame range, looked up in a `VoiceManifest`. A clip missing from the manifest is skipped (never thrown) — a render must not fail just because a line has not been recorded yet. |
| `EffectsLayer.tsx` | One `<CueTrack>` for the whole episode: `cueSfx.ts`'s cues, ducked under `voiceEnvelope.ts`'s envelope using kit's real ducking/ceiling math. |
| `MusicLayer.tsx` | One looping bed (kit's `MusicBed`), ducked the same way. Refuses to render when a bed is given with no licence note (`MusicBedSpec.licence`); renders nothing when no bed is given. |
| `SoundLayer.tsx` | Composes the three into the one audio layer a format mounts once, at frame 0. |

## Using it

```tsx
import {SoundLayer} from '../../quiz/sound';
import voiceManifest from '../../../public/<format>/voiceover/<episode>/manifest.json';

<SoundLayer timeline={timeline} manifest={voiceManifest} music={MUSIC_BED /* or omit */} />
```

`timeline` comes from `loadEpisode`/`buildTimeline` (`src/quiz/engine`). `manifest` is the JSON
`scripts/voice/build_manifest.mjs` writes for one episode (see `scripts/voice/README.md`).

## Ducking, without a measured voice-over

`src/kit/audio/ducking.ts`'s `createDuck` takes a `VoEnvelope`: real RMS, sampled at `hz`. The reference repos either
hand-time a duck curve from clip start/length (nfl's `Audio.tsx`) or bake one from the same (christmas's
`scripts/build_xmas_duck.ts`). `voiceEnvelope.ts` generalises both at once: it is a *pure function of the timeline*,
so it can feed kit's real attack/hold/release and "never louder than the voice" ceiling (`mix.ts`) without ever
reading an audio file. The assumed level (`ASSUMED_VOICE_DB`) must match what `scripts/voice/master_voice.py` masters
every clip to, so the assumption is true of the clips that actually play; the two are documented together.

## Licence

No audio file lives in this folder. `VoiceLayer` only plays files a `VoiceManifest` names (built by `scripts/voice`
from recorded, licensed voice-over — see that folder's README). `MusicLayer` refuses an unlicensed bed outright. SFX
come from `src/kit/audio`'s families, already checked and synthesised from scratch (see
`docs/progress/3B-audio.md`).

## Source rules

Pure: no `Math.random`, no wall clock (checked by `sound.rules.test.ts`, which also checks the layer only imports
`src/kit`, `src/quiz/engine`, itself, `react` and `remotion` — never `components`, `screens`, `bonus`, `formats` or
`thumbnail`).
