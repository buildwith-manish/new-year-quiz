# scripts/voice

Voice-over pipeline for ANY episode. The episode file (`src/quiz/engine` schema) lists every clip by slot as `{id, sec}`;
nothing here knows a format, a card layout or a CSV. Output is a `VoiceManifest` (`src/quiz/sound/types.ts`) that a format
passes to `<SoundLayer manifest={...}>`.

## Order

```
source clips ──► clean_clips.sh ──► master_voice.py ──► measure_clips.py ──► episodeVoice.mjs --apply ──► build_manifest.mjs
 (<id>.wav/.mp3)   trim + loudnorm     one chain, one RMS    ffprobe lengths      write `sec` into the      check, measure, write
                   48 kHz mono         length unchanged      -> durations.json    episode file              manifest.json
```

```bash
EP=src/quiz/formats/<format>/episodes/<episode>.json     # any episode file
VO=public/<format>/voiceover/<episode>                    # must be under public/ (staticFile)

node --import tsx scripts/voice/episodeVoice.mjs $EP                      # 0. what the episode expects (slot, id, sec)
bash   scripts/voice/clean_clips.sh $EP $VO/source $VO/clips             # 1. check ids vs files, trim, loudnorm
python3 scripts/voice/master_voice.py $VO/clips $VO/mastered             # 2. chain + gain to RMS -18 dBFS
node --import tsx scripts/voice/episodeVoice.mjs $EP --ids > /tmp/ids.txt
python3 scripts/voice/measure_clips.py $VO/mastered --ids /tmp/ids.txt --out /tmp/durations.json   # 3.
node --import tsx scripts/voice/episodeVoice.mjs --apply /tmp/durations.json $EP --write            # 4. (dry run without --write)
node --import tsx scripts/voice/build_manifest.mjs $EP --clips $VO/mastered --out $VO/manifest.json # 5.
```

Step 4 matters: the timeline sizes each slot from the `sec` in the episode (`fitSlot`), and cleaning (trim + 0.1 s pads)
changes every clip's length. Step 5 fails if a clip is more than `--tolerance` (0.02 s) from its declared `sec`, so a stale
episode can never ship a clip that overruns its slot.

## Files

| File | What |
| --- | --- |
| `episodeVoice.mjs` | Reads an episode through the real engine (`parseEpisode` with the format and bonus registries read from disk). `--ids`, `--json`, table, and `--apply durations.json [--write]`. Importable: `collectClips`, `applySecs`, `duplicateProblems`. |
| `clean_clips.sh` | ffmpeg two-pass loudnorm, silence trim, 0.1 s pads, 48 kHz mono. Fails before writing when ids and files disagree. |
| `master_voice.py` | numpy + scipy only. High-pass 80 Hz, 3:1 compressor, +1.5 dB presence at 3 kHz, -1 dB limiter, then one gain per clip to RMS -18 dBFS. Reports peak, RMS and BS.1770 LUFS. Never changes a clip's length. |
| `measure_clips.py` | ffprobe lengths -> `{id: seconds}`; `--ids` cross-checks the folder against the episode. |
| `build_manifest.mjs` | Checks every episode clip exists, measures it, compares to the declared `sec`, writes the manifest. |
| `lufs.py` | BS.1770-4 integrated loudness and plain RMS in numpy/scipy (shared with the demo loudness report). |

## Environment and options

| Name | Where | Default |
| --- | --- | --- |
| `SILENCE_DB`, `TARGET_LUFS`, `TP`, `LRA`, `MIN_SEC` | `clean_clips.sh` env | -50, -16, -1.5, 11, 0.3 |
| `DRY_RUN=1` | `clean_clips.sh` env | checks and a duration table only |
| `IDS_FILE` | `clean_clips.sh` env, with `-` in place of the episode | one id per line |
| `--target-rms`, `--ceiling`, `--top` | `master_voice.py` | -18, -1, 5 |
| `--public`, `--tolerance`, `--allow-missing`, `--allow-extra` | `build_manifest.mjs` | `public`, 0.02, off, off |

Needs: `ffmpeg`, `ffprobe`, `python3` with `numpy` and `scipy`, and `tsx` (already a dev dependency; the engine is TypeScript).

## The -18 dBFS contract

`src/quiz/sound/voiceEnvelope.ts` `ASSUMED_VOICE_DB` (-18) is the speaking level the ducker and the "never louder than the
voice" ceiling assume. `master_voice.py --target-rms` defaults to the same number. Change both together.
RMS here is the plain RMS of the samples above a -50 dBFS gate, so a clip's silent pads do not lower it.

## What it generalises

| Original | Became | What changed |
| --- | --- | --- |
| nfl-quiz `clean_nfl_clips.sh` | `clean_clips.sh` | ids come from the episode (through the engine), not `docs/nfl/lines.csv`; paths are arguments. Same two-pass loudnorm, trim and pads. |
| nfl-quiz `build_nfl_timings.py` | `measure_clips.py` + `episodeVoice.mjs --apply` | measuring only; no slot-key walk (hook/level/card/clue/rank), because the episode already names each clip's slot. No generated `.ts`: the lengths go into the episode file. |
| nfl-quiz `build_nfl_audio_map.ts` | `build_manifest.mjs` | no per-format card, level or rank walk and no generated `audioMap.ts`; a flat id -> file + seconds manifest, checked against the episode. |
| christmas-quiz `master_xmas_voice.py` | `master_voice.py` | same chain order and settings, built with scipy instead of pedalboard; target is RMS -18 dBFS (the sound layer's assumption) rather than -16 LUFS; LUFS is reported through our own BS.1770 code instead of pyloudnorm. |

## Licence

These scripts contain no audio. The clips you feed them must be recordings you have the right to use; `build_manifest.mjs`
only references them. The synthetic clips used to test the scripts were generated from sine waves and noise.
