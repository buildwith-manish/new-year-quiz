#!/usr/bin/env python3
"""Generate timed caption cues JSON from an episode JSON file."""
import json
import sys


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: python3 scripts/publish/make_captions.py <episode.json> <out-cues.json>", file=sys.stderr)
        sys.exit(1)
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        ep = json.load(f)
    cues = []
    t = 0.0
    for q in ep.get("questions", []):
        prompt = q.get("prompt", "")
        answer = q.get("answer", "")
        cues.append({"startSec": round(t, 3), "endSec": round(t + 2.5, 3), "text": prompt})
        t += 8.0
        cues.append({"startSec": round(t, 3), "endSec": round(t + 2.5, 3), "text": f"Answer: {answer}"})
        t += 3.0
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2)
    print(f"Wrote {len(cues)} caption cues to {sys.argv[2]}")


if __name__ == "__main__":
    main()
