"""ITU-R BS.1770-4 integrated loudness in numpy/scipy only (no pyloudnorm). Shared by master_voice.py and the demo loudness report.

K-weighting = a high-shelf (+4 dB, ~1.68 kHz) then a ~38 Hz high-pass, both designed for any sample rate from the
standard's analogue prototypes (same method as pyloudnorm). Mono or multichannel input: (samples,) or (channels, samples).
"""
import numpy as np
from scipy.signal import lfilter


def _shelf(fs):
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = np.tan(np.pi * f0 / fs)
    Vh = 10 ** (G / 20.0)
    Vb = Vh ** 0.4996667741545416
    a0 = 1.0 + K / Q + K * K
    b = np.array([(Vh + Vb * K / Q + K * K) / a0, 2.0 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0])
    a = np.array([1.0, 2.0 * (K * K - 1.0) / a0, (1.0 - K / Q + K * K) / a0])
    return b, a


def _highpass(fs):
    f0, Q = 38.13547087602444, 0.5003270373238773
    K = np.tan(np.pi * f0 / fs)
    a = np.array([1.0, 2.0 * (K * K - 1.0) / (1.0 + K / Q + K * K), (1.0 - K / Q + K * K) / (1.0 + K / Q + K * K)])
    return np.array([1.0, -2.0, 1.0]), a


def k_weight(x, fs):
    x = np.atleast_2d(np.asarray(x, dtype=np.float64))
    out = []
    for ch in x:
        y = lfilter(*_shelf(fs), ch)
        out.append(lfilter(*_highpass(fs), y))
    return np.array(out)


def integrated_lufs(x, fs):
    """Gated integrated loudness, LUFS. Raises ValueError for audio shorter than one 400 ms block. -inf for silence."""
    x = np.atleast_2d(np.asarray(x, dtype=np.float64))
    block, step = int(round(0.4 * fs)), int(round(0.1 * fs))
    if x.shape[1] < block:
        raise ValueError("audio shorter than 0.4 s")
    z = k_weight(x, fs) ** 2
    starts = range(0, x.shape[1] - block + 1, step)
    ms = np.array([z[:, s:s + block].mean(axis=1).sum() for s in starts])  # channel weights 1 (mono / L+R)
    with np.errstate(divide="ignore"):
        loud = -0.691 + 10 * np.log10(ms)
    keep = loud > -70
    if not keep.any():
        return float("-inf")
    rel = -0.691 + 10 * np.log10(ms[keep].mean()) - 10
    keep = loud > rel
    if not keep.any():
        return float("-inf")
    return float(-0.691 + 10 * np.log10(ms[keep].mean()))


def rms_db(x, gate_db=-50.0):
    """Plain RMS in dBFS over the samples above `gate_db` (so the silent pads of a clip do not lower it)."""
    x = np.asarray(x, dtype=np.float64).ravel()
    g = 10 ** (gate_db / 20)
    a = x[np.abs(x) > g]
    return -120.0 if a.size == 0 else float(20 * np.log10(np.sqrt(np.mean(a * a))))


def peak_db(x):
    p = float(np.max(np.abs(x))) if np.size(x) else 0.0
    return -120.0 if p <= 0 else 20 * np.log10(p)
