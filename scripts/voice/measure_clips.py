#!/usr/bin/env python3
"""Measure voice clips with ffprobe and write {id: seconds}.

Generalises nfl-quiz scripts/build_nfl_timings.py. That script also walked a per-format lines.csv to key each clip to a
slot; here the EPISODE says which clip is in which slot, so this only measures. Put the result in the episode with
    node --import tsx scripts/voice/episodeVoice.mjs --apply durations.json <episode.json> --write

Run:  python3 scripts/voice/measure_clips.py <clips-dir> [--out durations.json] [--ids ids.txt]
--ids   one id per line (e.g. `episodeVoice.mjs ep.json --ids > ids.txt`): fail when a listed id has no clip or a clip is
        not listed. Without it every clip in the folder is measured.
Exit 1 (nothing written) on a duplicate id (wav and mp3), an unreadable clip, or an --ids mismatch.
"""
import argparse, json, subprocess, sys
from pathlib import Path

EXTS = {".wav", ".mp3"}


def duration(path: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        raise SystemExit(f"FAIL: ffprobe could not read {path}: {r.stderr.strip() or 'no duration'}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("clips", type=Path)
    ap.add_argument("--out", type=Path, default=Path("durations.json"))
    ap.add_argument("--ids", type=Path)
    a = ap.parse_args()
    if not a.clips.is_dir():
        raise SystemExit(f"FAIL: no such folder: {a.clips}")
    files: dict[str, Path] = {}
    problems = []
    for p in sorted(a.clips.iterdir()):
        if p.suffix.lower() in EXTS:
            if p.stem in files:
                problems.append(f"{p.stem}: two files ({files[p.stem].name}, {p.name})")
            files[p.stem] = p
    if a.ids:
        ids = [l.strip() for l in a.ids.read_text().splitlines() if l.strip()]
        problems += [f"{i}: in the episode but no clip in {a.clips}" for i in ids if i not in files]
        problems += [f"{i}: clip not in the episode" for i in sorted(set(files) - set(ids))]
    if not files:
        problems.append(f"no .wav or .mp3 clips in {a.clips}")
    if problems:
        print(f"FAIL ({len(problems)}):", file=sys.stderr)
        for m in problems:
            print("  " + m, file=sys.stderr)
        sys.exit(1)
    secs = {i: round(duration(p), 3) for i, p in files.items()}
    a.out.write_text(json.dumps(secs, indent=2) + "\n")
    print(f"ok: {len(secs)} clips, total {sum(secs.values()):.1f} s -> {a.out}")


if __name__ == "__main__":
    main()
