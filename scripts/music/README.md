# scripts/music

`make_music.py`: an original music bed, synthesized from scratch (numpy + scipy only, no samples, no pedalboard, no ffmpeg), for any format.

```
python3 scripts/music/make_music.py --mood calm --key "D major" --bpm 90 --seconds 120 --lufs -30 --out public/music/calm --name bed
python3 scripts/music/make_music.py --list-moods
python3 scripts/music/make_music.py --selftest      # theory, determinism, loudness, peak ceiling, loop seam
```

| option | default | |
|---|---|---|
| `--mood` | calm | `calm`, `warm`, `bright`, `tense`: chord order, pad brightness, pluck / bell / pulse density, default BPM |
| `--key` | D major | `"<note> major"` or `"<note> minor"` (`Bb`, `F#` ok) |
| `--bpm` | the mood's | |
| `--seconds` | 60 | minimum; rounded UP to whole cycles (4 chords x `--bars-per-chord` bars) |
| `--bars-per-chord` | 2 | |
| `--seed` | 1 | same arguments + seed = the same file, byte for byte |
| `--lufs` / `--peak-db` | -30 / -1 | BS.1770 integrated target (`scripts/voice/lufs.py`) and sample-peak ceiling |
| `--wet` | 0.3 | reverb mix |

Writes `<out>/<name>.wav` (48 kHz, 24-bit, stereo, loops without a click) and `<out>/manifest.json` (bpm, key, mood, chords, seed, cycles, measured LUFS / peak / seam ratio,
`loop: true`, and `licence`). Use it with `MusicLayer`: `bed = {src: '<out>/<name>.wav', licence: manifest.licence}`. `MusicLayer` refuses a bed with no licence note.

## Licence
Every sound is a sine, triangle or 2-operator FM oscillator, or noise filtered into a reverb impulse response. No samples, no recordings, no third-party music, no tune taken from
any work. The manifest carries that statement. Nobody has listened to the output: check by ear before publishing.

## Loudness and ducking
A bed is set to -30 LUFS by default, under the voice (`master_voice.py` masters the voice to RMS -18 dBFS; the sound layer ducks the bed against it). If the target would put the peak
over the ceiling, the gain is lowered to fit and the manifest says `lufsReached: false`: nothing is limited or clipped.

## Seamless loop
The dry cycle is rendered 3 times, run through the chain, and the middle copy is kept. The chain is linear and time-invariant (2nd-order high-pass at 120 Hz, a -3 dB dip at 3 kHz for the voice pocket,
a convolution reverb), so that copy starts and ends in the same state. `seamRatio` in the manifest is the largest jump across the seam over the largest jump inside the file (about 1 or less is no click).

## How it generalises make_dontsay_music.py and make_xmas_music.py
- Both hard-code one chord set (D major `Dadd9 | Bm7 | Gmaj7 | Asus4`; C / F / Am) and one tempo. Here the chords are seventh chords built from the key's scale degrees (`MOODS[...].prog`), voiced around C3 to C5, so any key works.
- Both use pedalboard (and soundfile or pyloudnorm). Here: scipy filters, a noise-built convolution reverb (instead of pedalboard's Reverb), detuned pad voices instead of a Chorus, and one gain instead of a compressor and limiter.
  Instruments are the dontsay ones (pad, FM pluck, bell, soft pulse, quiet sub added after the high-pass).
- dontsay's five level beds, hook, check-in and outro, and xmas's bed timed to the video's three parts, are not carried over: this is one loop-able bed per run. Run it once per mood or key for variety.
- Not written: mp3 (convert with ffmpeg if size matters).
