#!/usr/bin/env python3
"""Master every voice clip through ONE identical chain, then set one gain so the speech sits at a fixed RMS.

Generalises christmas-quiz scripts/master_xmas_voice.py with numpy + scipy only (no pedalboard, no pyloudnorm).

Reads  <src>/*.wav   (cleaned clips from clean_clips.sh; never modified)
Writes <dst>/*.wav   (same names, same sample rate, same LENGTH: slot timing comes from the clip lengths)

The chain, in this order, identical for every clip (no reverb, no effects on the voice):
  1. high-pass      80 Hz, 2nd order
  2. compressor     3:1, threshold -18 dB, attack 10 ms, release 100 ms (feed-forward, peak detector)
  3. presence bell  +1.5 dB at 3 kHz, Q 0.8
  4. limiter        ceiling -1 dB (look-ahead 5 ms, smoothed; never exceeds the ceiling)
Then one gain per clip so the plain RMS of the speech (samples above the -50 dBFS gate) is --target-rms (default -18 dBFS).
-18 dBFS RMS is what src/quiz/sound/voiceEnvelope.ts ASSUMED_VOICE_DB assumes the clips are at: keep the two equal.
Integrated loudness (BS.1770-4, lufs.py) is reported but is not the target.
A gain can push a peak over the ceiling; the limiter runs again then, and the gain is corrected (at most 3 rounds, reported).

Run:  python3 scripts/voice/master_voice.py <src> <dst> [--target-rms -18] [--ceiling -1] [--top 5]
Exit 1 when a clip is not mono 16/24-bit/float WAV, is silent, or changes length.
"""
import argparse, sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, lfilter, sosfilt

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lufs import integrated_lufs, peak_db, rms_db  # noqa: E402

CHAIN = dict(highpass_hz=80, comp_threshold_db=-18.0, comp_ratio=3.0, comp_attack_ms=10.0, comp_release_ms=100.0,
             presence_hz=3000.0, presence_gain_db=1.5, presence_q=0.8, lookahead_ms=5.0)


def read(path: Path):
    sr, x = wavfile.read(path)
    if x.ndim != 1:
        raise SystemExit(f"FAIL: {path.name}: {x.shape[1]} channels; voice clips are mono")
    if x.dtype == np.int16:
        x = x / 32768.0
    elif x.dtype == np.int32:
        x = x / 2147483648.0
    elif x.dtype != np.float32 and x.dtype != np.float64:
        raise SystemExit(f"FAIL: {path.name}: unsupported sample type {x.dtype}")
    return sr, x.astype(np.float64)


def compressor(x, sr, thr_db, ratio, atk_ms, rel_ms):
    ca, cr = np.exp(-1.0 / (sr * atk_ms / 1000)), np.exp(-1.0 / (sr * rel_ms / 1000))
    lev = np.abs(x)
    env = np.empty_like(lev)
    e = 0.0
    for i, v in enumerate(lev):
        c = ca if v > e else cr
        e = c * e + (1 - c) * v
        env[i] = e
    db = 20 * np.log10(np.maximum(env, 1e-9))
    over = np.maximum(db - thr_db, 0.0)
    return x * 10 ** (-(over * (1 - 1 / ratio)) / 20)


def peaking(x, sr, f0, gain_db, q):
    A, w0 = 10 ** (gain_db / 40), 2 * np.pi * f0 / sr
    al = np.sin(w0) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w0), 1 - al * A])
    a = np.array([1 + al / A, -2 * np.cos(w0), 1 - al / A])
    return lfilter(b / a[0], a / a[0], x)


def limiter(x, sr, ceiling_db, lookahead_ms):
    c = 10 ** (ceiling_db / 20)
    n = max(1, int(sr * lookahead_ms / 1000))
    g = np.minimum(1.0, c / np.maximum(np.abs(x), 1e-12))
    g = minimum_filter1d(g, size=2 * n + 1, mode="nearest")  # hold the dip across the look-ahead window
    g = uniform_filter1d(g, size=2 * n + 1, mode="nearest")  # smooth: never above the held minimum, so peaks stay under
    return x * g


def chain(x, sr, ceiling_db):
    s = CHAIN
    x = sosfilt(butter(2, s["highpass_hz"], btype="highpass", fs=sr, output="sos"), x)
    x = compressor(x, sr, s["comp_threshold_db"], s["comp_ratio"], s["comp_attack_ms"], s["comp_release_ms"])
    x = peaking(x, sr, s["presence_hz"], s["presence_gain_db"], s["presence_q"])
    return limiter(x, sr, ceiling_db, s["lookahead_ms"])


def master_one(path: Path, target_rms, ceiling):
    sr, x = read(path)
    if rms_db(x) <= -100:
        raise SystemExit(f"FAIL: {path.name}: silent clip")
    before = (peak_db(x), rms_db(x))
    y = chain(x, sr, ceiling)
    limited = 0
    for _ in range(3):
        y = y * 10 ** ((target_rms - rms_db(y)) / 20)
        if peak_db(y) > ceiling + 0.01:
            y = limiter(y, sr, ceiling, CHAIN["lookahead_ms"])
            limited += 1
        else:
            break
    if y.shape != x.shape:
        raise SystemExit(f"FAIL: {path.name}: length changed from {x.size} to {y.size} samples")
    try:
        lufs = integrated_lufs(y, sr)
    except ValueError:
        lufs = float("nan")
    return sr, y, dict(id=path.stem, bp=before[0], br=before[1], ap=peak_db(y), ar=rms_db(y), lufs=lufs, limited=limited)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("src", type=Path)
    ap.add_argument("dst", type=Path)
    ap.add_argument("--target-rms", type=float, default=-18.0)
    ap.add_argument("--ceiling", type=float, default=-1.0)
    ap.add_argument("--top", type=int, default=5)
    a = ap.parse_args()
    files = sorted(a.src.glob("*.wav")) if a.src.is_dir() else []
    if not files:
        raise SystemExit(f"FAIL: no .wav clips in {a.src}")
    a.dst.mkdir(parents=True, exist_ok=True)
    rows = []
    for p in files:
        sr, y, row = master_one(p, a.target_rms, a.ceiling)
        wavfile.write(a.dst / p.name, sr, np.round(np.clip(y, -1, 1) * 32767).astype(np.int16))
        rows.append(row)
    print(f"Mastered {len(rows)} clips: {a.src} -> {a.dst}")
    print(f"Chain (same for every clip): high-pass {CHAIN['highpass_hz']} Hz, compressor {CHAIN['comp_ratio']:g}:1 thr {CHAIN['comp_threshold_db']:g} dB, "
          f"presence +{CHAIN['presence_gain_db']:g} dB @ {CHAIN['presence_hz']:g} Hz, limiter {a.ceiling:g} dB, gain to RMS {a.target_rms:g} dBFS")
    print(f"\n{'clip':16s} {'before pk':>9s} {'before RMS':>10s} {'after pk':>9s} {'after RMS':>9s} {'LUFS':>7s}")
    for r in sorted(rows, key=lambda r: r["br"])[: a.top] + sorted(rows, key=lambda r: -r["br"])[: a.top]:
        print(f"{r['id']:16s} {r['bp']:9.1f} {r['br']:10.1f} {r['ap']:9.1f} {r['ar']:9.2f} {r['lufs']:7.1f}")
    miss = max(abs(r["ar"] - a.target_rms) for r in rows)
    print(f"\nAfter: RMS {min(r['ar'] for r in rows):.2f} to {max(r['ar'] for r in rows):.2f} dBFS (target {a.target_rms:g}, worst miss {miss:.2f} dB); "
          f"highest peak {max(r['ap'] for r in rows):.2f} dBFS (ceiling {a.ceiling:g}).")
    lim = [r["id"] for r in rows if r["limited"]]
    print(f"Clips that needed the limiter again after the gain: {len(lim)}" + (f" ({', '.join(lim)})" if lim else ""))
    if miss > 0.3:
        print("WARNING: some clips could not reach the target RMS without passing the ceiling: " + ", ".join(r["id"] for r in rows if abs(r["ar"] - a.target_rms) > 0.3))
        sys.exit(3)


if __name__ == "__main__":
    main()
