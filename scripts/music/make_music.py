#!/usr/bin/env python3
"""
make_music.py - an original, synthesized, loop-able music bed for any quiz format (numpy + scipy only, no samples).

Generalises make_dontsay_music.py (one hard-coded D major chord cycle) and make_xmas_music.py (one hard-coded C
pentatonic bed timed to one video) into one tool: you give a mood, a BPM, a key and a length; the chords, the pad,
the pluck, the bells and the pulse follow from those. Nothing is hard-coded to a format. Like kit_make_sfx.py, every sound is built from
sines, triangle waves, 2-operator FM and filtered noise. Nothing is sampled, recorded or taken from any existing tune.

  python3 scripts/music/make_music.py --mood calm --key "D major" --bpm 90 --seconds 120 --lufs -30 --out public/music/calm
  python3 scripts/music/make_music.py --list-moods

Output (in --out):
  <name>.wav       48 kHz 24-bit stereo, a whole number of cycles, SEAMLESS when looped (the file starts and ends in
                   the same state; tiling it has no click)
  manifest.json    sampleRate, bpm, key, mood, chords, seed, seconds, loop, measured LUFS / peak / seam ratio, and the licence note
  Wire it up with MusicLayer's `bed` ({src, licence, ...}); `licence` is the manifest's `licence` string.

Moods: calm, warm, bright, tense (see MOODS). Chord names are written with sharps (a Bb major bed lists A#maj7). --bpm and --key override the mood's defaults. Same arguments + same --seed give the
same file, byte for byte.

How the loop is seamless: the dry cycle (--bars-per-chord x 4 chords) is rendered three times back to back, run through the
chain, and the MIDDLE copy is kept. Every effect is linear and time-invariant (filters, a convolution reverb), so the kept
copy starts and ends in the same state. The reverb tail of the first copy runs into the second, which is what makes the
loop point inaudible. `--seconds` is rounded UP to whole cycles (so the bed may be a little longer than asked).

Loudness: BS.1770 integrated (scripts/voice/lufs.py, K-weighted and gated), set with one gain to --lufs (default -30, a bed sits under
the voice, which scripts/voice/master_voice.py puts at RMS -18 dBFS). If the target would put the peak over --peak-db the gain
is lowered to fit and the manifest says so (`lufsReached: false`); nothing is limited or clipped. Nothing here has been listened to.

Needs: numpy, scipy.
"""
import argparse
import json
import math
import os
import sys
import wave
import zlib

import numpy as np
from scipy import signal

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "voice"))
from lufs import integrated_lufs  # noqa: E402

SR = 48000
SUB_GAIN = 0.009
NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
FLATS = {"DB": 1, "EB": 3, "GB": 6, "AB": 8, "BB": 10}
SCALES = {"major": [0, 2, 4, 5, 7, 9, 11], "minor": [0, 2, 3, 5, 7, 8, 10]}

LICENCE = (
    "Synthesized from scratch by scripts/music/make_music.py with numpy and scipy: sine, triangle and FM oscillators, "
    "filtered noise and a convolution reverb built from noise. No samples, no recordings, no third-party music or "
    "plug-ins, and no tune taken from any existing work. Original; free to use in this kit's videos."
)

# One mood = everything that is not key, tempo or length. `prog` are scale degrees (1-7) per mode, one per chord.
# `pluck` are eighth-note slots (0..15 per 2-bar chord at 4/4); `air` sparse high bells per chord; `pulse` 0 none, 1 every beat, 2 every other.
MOODS = {
    "calm": dict(bpm=90, prog={"major": [1, 6, 4, 5], "minor": [1, 6, 3, 7]}, bright=0.0, pluck=[], air=1, pulse=0, index=1.0, bells=[]),
    "warm": dict(bpm=76, prog={"major": [1, 4, 6, 5], "minor": [1, 4, 6, 5]}, bright=0.3, pluck=[0, 6, 10], air=1, pulse=0, index=1.2, bells=[]),
    "bright": dict(bpm=110, prog={"major": [1, 5, 6, 4], "minor": [1, 7, 6, 7]}, bright=0.6, pluck=[0, 3, 6, 8, 11, 14], air=2, pulse=2, index=1.6, bells=[4, 12]),
    "tense": dict(bpm=100, prog={"major": [6, 4, 1, 5], "minor": [1, 6, 4, 5]}, bright=0.1, pluck=[0, 5, 10], air=1, pulse=1, index=2.0, bells=[]),
}
PLUCK_TONES = [0, 2, 3, 1, 2, 3, 1, 2]
GAIN_PAD, GAIN_PLUCK, GAIN_AIR, GAIN_PULSE = 0.10, 0.20, 0.09, 0.16


# ---------------------------------------------------------------------------------------------------- theory
def parse_key(text):
    """'D major', 'a minor', 'F# minor', 'Bb major' -> (tonic pitch class 0-11, mode)."""
    parts = text.strip().split()
    if len(parts) != 2 or parts[1].lower() not in SCALES:
        raise SystemExit(f'--key must look like "D major" or "A minor", got "{text}"')
    name = parts[0].upper()
    if name in FLATS:
        pc = FLATS[name]
    else:
        names = [n.upper() for n in NOTE_NAMES]
        if name not in names:
            raise SystemExit(f'unknown key note "{parts[0]}"')
        pc = names.index(name)
    return pc, parts[1].lower()


def mtof(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def chord_for(tonic, mode, degree):
    """Seventh chord on scale degree 1-7, voiced as four MIDI notes in about C3..C5, plus its sub-bass root. Returns (name, notes, sub_root)."""
    scale = SCALES[mode]
    idx = [(degree - 1 + k) % 7 for k in (0, 2, 4, 6)]
    octs = [(degree - 1 + k) // 7 for k in (0, 2, 4, 6)]
    pcs = [(tonic + scale[i]) % 12 for i in idx]
    raw = [tonic + scale[i] + 12 * o for i, o in zip(idx, octs)]
    root = raw[0]
    while root < 48:
        root += 12
    while root >= 60:
        root -= 12
    shift = root - raw[0]
    notes = [r + shift for r in raw]
    third, fifth, seventh = notes[1] - notes[0], notes[2] - notes[0], notes[3] - notes[0]
    # Quality from the intervals: minor/major third, then maj7 (11), 7 (10, dominant after a major third, m7 after a minor one).
    name = NOTE_NAMES[pcs[0]] + ("m" if third == 3 else "") + ("maj7" if seventh == 11 else "7")
    if fifth == 6:
        name += "b5"
    return name, notes, pcs[0] + 24


# ---------------------------------------------------------------------------------------------------- synthesis
def env_ar(n, att, rel):
    """Raised-cosine attack over `att` samples, hold, raised-cosine release over `rel` samples."""
    e = np.ones(n)
    att = min(att, n)
    rel = min(rel, n - att)
    if att > 0:
        e[:att] = 0.5 - 0.5 * np.cos(np.pi * np.arange(att) / att)
    if rel > 0:
        e[n - rel:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(rel) / rel)
    return e


def add(buf, sig, at_sec):
    i = int(round(at_sec * SR))
    n = min(sig.shape[0], buf.shape[0] - i)
    if n > 0 and i >= 0:
        buf[i:i + n] += sig[:n]


def pan(mono, p):
    a = p * math.pi / 2
    return np.stack([mono * math.cos(a), mono * math.sin(a)], axis=1)


def pad(buf, notes, t0, hold, bright, gain, rng):
    """Soft pad: 3 detuned voices per note (this is the chorus), sine blended with triangle, 1.2 s attack, 1.6 s release."""
    att, rel = 1.2, 1.6
    n = int(round((hold + rel) * SR))
    t = np.arange(n) / SR
    env = env_ar(n, int(att * SR), int(rel * SR))
    tri_mix = 0.25 + 0.5 * bright
    for k, m in enumerate(notes):
        for cents, p in ((-7, 0.25), (0, 0.5), (7, 0.75)):
            f = mtof(m) * 2 ** (cents / 1200)
            ph = rng.uniform(0, 2 * np.pi)
            ang = 2 * np.pi * f * t + ph
            s = (1 - tri_mix) * np.sin(ang) + tri_mix * (2 / np.pi) * np.arcsin(np.sin(ang))
            add(buf, pan(s * env * gain, p), t0)
        if bright > 0 and k >= len(notes) - 2:
            ph = rng.uniform(0, 2 * np.pi)
            add(buf, pan(np.sin(2 * np.pi * mtof(m + 12) * t + ph) * env * gain * 0.5 * bright, 0.5), t0)


def sub(buf, root, t0, hold, gain):
    n = int(round((hold + 1.2) * SR))
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * mtof(root) * t) * env_ar(n, int(0.8 * SR), int(1.2 * SR)) * gain
    add(buf, np.stack([s, s], axis=1), t0)


def pluck(buf, midi, t0, gain, index, p):
    """Felt-piano-like pluck: 2-operator FM (ratio 1), index and amplitude decay, 10 ms attack."""
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    f = mtof(midi)
    idx = index * np.exp(-t / 0.22)
    s = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.15)
    add(buf, pan(s * np.exp(-t / 0.8) * env_ar(n, int(0.010 * SR), int(0.15 * SR)) * gain, p), t0)


def bell(buf, midi, t0, gain, p):
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    f = mtof(midi)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    add(buf, pan(s * np.exp(-t / 1.1) * env_ar(n, int(0.040 * SR), int(0.3 * SR)) * gain, p), t0)


def pulse(buf, t0, gain, midi):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * mtof(midi) * t) * np.exp(-t / 0.12) * env_ar(n, int(0.012 * SR), int(0.05 * SR))
    add(buf, pan(s * gain, 0.5), t0)


def air_notes(chord_notes, count, beat, rng):
    """Deterministic sparse high notes: chord tones two octaves up, kept under about 1.5 kHz."""
    out = []
    for i in range(count):
        m = chord_notes[int(rng.integers(0, len(chord_notes)))] + 24
        while m > 88:
            m -= 12
        out.append((m, (float(rng.choice([1.0, 2.5, 4.0, 5.5, 6.5])) + 0.5 * i) * beat))
    return out


def render_chord(main, subbuf, chord, t0, cfg, chord_sec, beat, rng):
    _, notes, root = chord
    pad(main, notes, t0, chord_sec, cfg["bright"], GAIN_PAD, rng)
    sub(subbuf, root, t0, chord_sec, 1.0)
    for j, e in enumerate(cfg["pluck"]):
        m = sorted(notes)[PLUCK_TONES[j % len(PLUCK_TONES)]] + 12
        pluck(main, m, t0 + e * beat / 2, GAIN_PLUCK, cfg["index"], 0.3 if j % 2 else 0.7)
    for m, off in air_notes(notes, cfg["air"], beat, rng):
        bell(main, m, t0 + off, GAIN_AIR, float(rng.uniform(0.25, 0.75)))
    for b in cfg["bells"]:
        bell(main, min(sorted(notes)[3] + 24, 90), t0 + b * beat / 2, GAIN_AIR * 0.9, 0.65)
    if cfg["pulse"]:
        beats = int(round(chord_sec / beat))
        for k in range(beats):
            if cfg["pulse"] == 2 and k % 2:
                continue
            pulse(main, t0 + k * beat, GAIN_PULSE * (1.0 if k % 4 == 0 else 0.7), root + 12)


# ---------------------------------------------------------------------------------------------------- chain
def peaking_sos(f0, gain_db, q):
    """RBJ peaking EQ as one biquad (b, a)."""
    a_ = 10 ** (gain_db / 40)
    w0 = 2 * math.pi * f0 / SR
    al = math.sin(w0) / (2 * q)
    c = math.cos(w0)
    b = np.array([1 + al * a_, -2 * c, 1 - al * a_])
    a = np.array([1 + al / a_, -2 * c, 1 - al / a_])
    return b / a[0], a / a[0]


def reverb_ir(seed, rt60=2.6, damping_hz=5000.0):
    """Synthetic room: decaying noise, darker as it decays (one-pole low-pass), decorrelated per channel. (n, 2), unit energy."""
    rng = np.random.default_rng(zlib.crc32(f"ir:{seed}".encode()))
    n = int(rt60 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for ch in range(2):
        x = rng.standard_normal(n) * np.exp(-6.91 * t / rt60)
        b, a = signal.butter(1, damping_hz / (SR / 2))
        x = signal.lfilter(b, a, x)
        x[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))  # 12 ms pre-delay ramp keeps the attack soft
        out[:, ch] = x / math.sqrt(np.sum(x ** 2))
    return out


def run_chain(main, subbuf, seed, wet):
    """High-pass 120 Hz, a wide -3 dB dip at 3 kHz (the voice pocket), then a convolution reverb. The sub joins AFTER the high-pass."""
    x = signal.sosfilt(signal.butter(2, 120.0, "hp", fs=SR, output="sos"), main, axis=0)
    b, a = peaking_sos(3000.0, -3.0, 0.5)
    x = signal.lfilter(b, a, x, axis=0)
    ir = reverb_ir(seed)
    wetsig = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1)
    return (1 - wet) * x + wet * wetsig * 3.0 + subbuf * SUB_GAIN


# ---------------------------------------------------------------------------------------------------- measure and write
def peak_db(x):
    return float(20 * np.log10(np.max(np.abs(x)) + 1e-12))


def seam_ratio(loop):
    """Largest sample-to-sample jump across the loop seam / largest jump inside the file (about 1 or less: no click)."""
    d = np.abs(np.diff(np.concatenate([loop[-2:], loop[:2]]), axis=0)).max()
    return float(d / (np.abs(np.diff(loop, axis=0)).max() + 1e-12))


def write_wav24(path, x):
    ints = np.round(np.clip(x, -1, 1) * 8388607).astype(np.int32).reshape(-1)
    b = np.empty((len(ints), 3), dtype=np.uint8)
    b[:, 0] = ints & 0xFF
    b[:, 1] = (ints >> 8) & 0xFF
    b[:, 2] = (ints >> 16) & 0xFF
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(b.tobytes())


def build(mood, key, bpm, seconds, bars_per_chord, seed, lufs_target, peak_limit, wet):
    cfg = MOODS[mood]
    tonic, mode = parse_key(key)
    bpm = bpm or cfg["bpm"]
    bpm = int(bpm) if float(bpm).is_integer() else bpm
    beat = 60.0 / bpm
    chord_sec = bars_per_chord * 4 * beat
    cycle_n = int(round(4 * chord_sec * SR))
    cycle_sec = cycle_n / SR
    cycles = max(1, math.ceil(seconds / cycle_sec))
    chords = [chord_for(tonic, mode, d) for d in cfg["prog"][mode]]
    rng = np.random.default_rng(zlib.crc32(f"{mood}:{key}:{bpm}:{seed}".encode()))
    state = rng.bit_generator.state
    copies = 3
    main = np.zeros((cycle_n * copies, 2))
    subbuf = np.zeros_like(main)
    for k in range(copies):
        rng.bit_generator.state = state  # identical material in every copy: that is what makes it loop
        for c, chord in enumerate(chords):
            render_chord(main, subbuf, chord, k * cycle_n / SR + c * chord_sec, cfg, chord_sec, beat, rng)
    full = run_chain(main, subbuf, seed, wet)
    x = np.tile(full[cycle_n:2 * cycle_n], (cycles, 1))
    loud = integrated_lufs(x.T, SR)
    gain_db = lufs_target - loud
    pk = peak_db(x) + gain_db
    reached = True
    if pk > peak_limit:
        gain_db -= pk - peak_limit
        reached = False
    y = x * 10 ** (gain_db / 20)
    info = dict(bpm=bpm, key=f"{key.split()[0][0].upper()}{key.split()[0][1:]} {mode}", mood=mood, chords=[c[0] for c in chords], barsPerChord=bars_per_chord,
                cycleBars=4 * bars_per_chord, cycleSeconds=round(cycle_sec, 4), cycles=cycles, seed=seed,
                gainDb=round(gain_db, 2), lufsTarget=lufs_target, lufsReached=reached)
    return y, info


def selftest():
    """Checks that need no listening: key and chord theory, determinism, loudness target, peak ceiling, a click-free loop seam."""
    assert parse_key("Bb major") == (10, "major") and parse_key("a minor") == (9, "minor")
    names = lambda mood, key: [chord_for(*parse_key(key), d)[0] for d in MOODS[mood]["prog"][parse_key(key)[1]]]
    assert names("calm", "D major") == ["Dmaj7", "Bm7", "Gmaj7", "A7"], names("calm", "D major")
    assert names("tense", "A minor") == ["Am7", "Fmaj7", "Dm7", "Em7"], names("tense", "A minor")
    for d in range(1, 8):  # every chord is four ascending voices inside C3..C5
        _, notes, _ = chord_for(2, "major", d)
        assert notes == sorted(notes) and 45 <= notes[0] < 60 and notes[-1] <= 80, notes
    for mood in sorted(MOODS):
        a, info = build(mood, "G major", 0, 5, 2, 7, -30.0, -1.0, 0.3)
        b, _ = build(mood, "G major", 0, 5, 2, 7, -30.0, -1.0, 0.3)
        assert np.array_equal(a, b), f"{mood}: not deterministic"
        assert abs(integrated_lufs(a.T, SR) + 30.0) < 0.1 and peak_db(a) <= -1.0 + 1e-6, mood
        assert seam_ratio(a) < 1.5, f"{mood}: loop seam {seam_ratio(a):.2f}"
        assert len(a) == info["cycles"] * int(round(4 * 2 * 4 * 60.0 / MOODS[mood]["bpm"] * SR)), mood
        c, _ = build(mood, "G major", 0, 5, 2, 8, -30.0, -1.0, 0.3)
        assert not np.array_equal(a, c), f"{mood}: seed has no effect"
    hot, info = build("bright", "G major", 0, 5, 2, 7, -3.0, -1.0, 0.3)  # an impossible target must lower the gain, not clip
    assert not info["lufsReached"] and peak_db(hot) <= -1.0 + 1e-6
    print("selftest ok")


def main():
    ap = argparse.ArgumentParser(description="Original synthesized, loop-able music bed (numpy + scipy only).")
    ap.add_argument("--mood", default="calm", choices=sorted(MOODS))
    ap.add_argument("--key", default="D major", help='e.g. "D major", "A minor", "Bb major"')
    ap.add_argument("--bpm", type=float, default=0, help="default: the mood's")
    ap.add_argument("--seconds", type=float, default=60, help="minimum length; rounded up to whole cycles")
    ap.add_argument("--bars-per-chord", type=int, default=2)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--lufs", type=float, default=-30.0, help="integrated loudness target (default -30)")
    ap.add_argument("--peak-db", type=float, default=-1.0, help="sample peak ceiling (default -1)")
    ap.add_argument("--wet", type=float, default=0.3, help="reverb mix 0..1")
    ap.add_argument("--name", default="bed")
    ap.add_argument("--out", default="out/music")
    ap.add_argument("--list-moods", action="store_true")
    ap.add_argument("--selftest", action="store_true", help="run the built-in checks and exit")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if a.list_moods:
        for k, v in MOODS.items():
            print(f"{k:8} {v['bpm']} BPM  major {v['prog']['major']}  minor {v['prog']['minor']}  plucks {len(v['pluck'])}  pulse {v['pulse']}")
        return
    if not (a.bars_per_chord >= 1 and a.seconds > 0 and 0 <= a.wet <= 1):
        raise SystemExit("--bars-per-chord must be >= 1, --seconds > 0, --wet 0..1")
    os.makedirs(a.out, exist_ok=True)
    y, info = build(a.mood, a.key, a.bpm, a.seconds, a.bars_per_chord, a.seed, a.lufs, a.peak_db, a.wet)
    wav = os.path.join(a.out, f"{a.name}.wav")
    write_wav24(wav, y)
    meas = dict(seconds=round(len(y) / SR, 3), lufs=round(integrated_lufs(y.T, SR), 1), samplePeakDb=round(peak_db(y), 1), seamRatio=round(seam_ratio(y), 2))
    manifest = dict(sampleRate=SR, bitDepth=24, channels=2, file=f"{a.name}.wav", loop=True, **info, **meas, licence=LICENCE,
                    tool="scripts/music/make_music.py", synthesis="numpy + scipy only; no samples")
    with open(os.path.join(a.out, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    print(f"{wav}: {meas['seconds']} s, {info['bpm']} BPM {info['key']} {info['mood']}, chords {' | '.join(info['chords'])}, "
          f"{meas['lufs']} LUFS (target {a.lufs}{'' if info['lufsReached'] else ', NOT reached: peak ceiling'}), peak {meas['samplePeakDb']} dB, seam {meas['seamRatio']}")


if __name__ == "__main__":
    main()
