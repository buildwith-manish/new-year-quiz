#!/usr/bin/env bash
# Clean voice clips for ANY episode. Step 1 checks the originals against the episode's clip ids, step 2 cleans them.
#   SRC/   originals, <id>.wav or <id>.mp3 (never touched)
#   OUT/   cleaned: 48 kHz mono wav, silence trimmed then 0.1 s of silence added at each end, two-pass loudnorm
# Generalises nfl-quiz scripts/clean_nfl_clips.sh: the id list comes from the episode file (episodeVoice.mjs --ids), not a per-format CSV.
#
# Run:  bash scripts/voice/clean_clips.sh <episode.json> <src-dir> <out-dir>
#   or  IDS_FILE=ids.txt bash scripts/voice/clean_clips.sh - <src-dir> <out-dir>      (one id per line)
# Env:  SILENCE_DB=-50  TARGET_LUFS=-16  TP=-1.5  LRA=11  MIN_SEC=0.3  DRY_RUN=1 (checks and a duration table only)
# Fails BEFORE writing anything when: an episode id has no file, a file has no id, an id has two files, a file is empty or
# shorter than MIN_SEC. Cleaning changes lengths (trim + pad), so run measure_clips.py on OUT afterwards and put the
# lengths in the episode (episodeVoice.mjs --apply) before building the manifest.
set -euo pipefail

EP="${1:-}"; SRC="${2:-}"; OUT="${3:-}"
[ -n "$EP" ] && [ -n "$SRC" ] && [ -n "$OUT" ] || { sed -n '2,13p' "$0" >&2; exit 2; }
SILENCE_DB="${SILENCE_DB:--50}"; TARGET_LUFS="${TARGET_LUFS:--16}"; TP="${TP:--1.5}"; LRA="${LRA:-11}"; MIN_SEC="${MIN_SEC:-0.3}"
PAD_MS=100; RATE=48000
HERE="$(cd "$(dirname "$0")" && pwd)"

command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || { echo "ffmpeg and ffprobe are required" >&2; exit 1; }
[ -d "$SRC" ] || { echo "missing source folder: $SRC" >&2; exit 1; }

tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

# ---- ids: from the episode (through the engine) or from IDS_FILE ----
if [ "$EP" = "-" ]; then
  [ -n "${IDS_FILE:-}" ] && [ -f "$IDS_FILE" ] || { echo "with '-' set IDS_FILE=<file with one id per line>" >&2; exit 1; }
  tr -d '\r' < "$IDS_FILE" | sed '/^$/d' | sort -u > "$tmp/ids.txt"
else
  node --import tsx "$HERE/episodeVoice.mjs" "$EP" --ids | sort -u > "$tmp/ids.txt" || { echo "could not read clip ids from $EP" >&2; exit 1; }
fi
[ -s "$tmp/ids.txt" ] || { echo "no voice clips in $EP: nothing to clean" >&2; exit 1; }

# ---- files in SRC: id = file name without extension ----
find "$SRC" -maxdepth 1 -type f \( -iname '*.wav' -o -iname '*.mp3' \) \
  | while IFS= read -r f; do b="$(basename "$f")"; printf '%s\t%s\n' "${b%.*}" "$b"; done | sort > "$tmp/files.tsv"
other="$(find "$SRC" -maxdepth 1 -type f ! \( -iname '*.wav' -o -iname '*.mp3' \) -printf '%f\n')"
cut -f1 "$tmp/files.tsv" > "$tmp/file_ids.txt"

fail=0
list() { echo "$1" | sed 's/^/  /' >&2; }
dups="$(uniq -d "$tmp/file_ids.txt")"
[ -z "$dups" ] || { echo "FAIL: same id with two files (wav and mp3):" >&2; list "$dups"; fail=1; }
missing="$(comm -23 "$tmp/ids.txt" "$tmp/file_ids.txt")"
extra="$(comm -13 "$tmp/ids.txt" "$tmp/file_ids.txt")"
[ -z "$missing" ] || { echo "FAIL: ids in the episode with no file ($(echo "$missing" | wc -l)):" >&2; list "$missing"; fail=1; }
[ -z "$extra" ] || { echo "FAIL: files whose id is not in the episode ($(echo "$extra" | wc -l)):" >&2; list "$extra"; fail=1; }
[ -z "$other" ] || { echo "FAIL: files that are not wav or mp3 in $SRC:" >&2; list "$other"; fail=1; }

# ---- durations ----
: > "$tmp/dur.tsv"
while IFS=$'\t' read -r id name; do
  f="$SRC/$name"
  size="$(stat -c %s "$f")"
  dur="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" 2>/dev/null || true)"
  dur="${dur:-0}"; [ "$dur" != "N/A" ] || dur=0
  [ "$size" -ne 0 ] || { echo "FAIL: empty file: $name" >&2; fail=1; }
  if awk -v d="$dur" -v m="$MIN_SEC" 'BEGIN{exit !(d < m)}'; then echo "FAIL: $name is $dur s (shorter than $MIN_SEC s)" >&2; fail=1; fi
  printf '%s\t%.3f\n' "$id" "$dur" >> "$tmp/dur.tsv"
done < "$tmp/files.tsv"
[ "$fail" -eq 0 ] || { echo "stopped: nothing written" >&2; exit 1; }
echo "ok: $(wc -l < "$tmp/ids.txt") ids, $(wc -l < "$tmp/files.tsv") files, all match, none empty or under $MIN_SEC s"
echo "total source: $(awk -F'\t' '{s+=$2} END{printf "%.1f s", s}' "$tmp/dur.tsv")"
[ "${DRY_RUN:-0}" != "1" ] || { echo "DRY_RUN=1: nothing written"; exit 0; }

# ---- clean: SRC -> OUT/<id>.wav ----
mkdir -p "$OUT"
TRIM="silenceremove=start_periods=1:start_threshold=${SILENCE_DB}dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=${SILENCE_DB}dB:detection=peak,areverse"
PAD="adelay=${PAD_MS}:all=1,apad=pad_dur=0.1"
MONO="aformat=channel_layouts=mono"
field() { sed -n "s/.*\"$1\" *: *\"\([^\"]*\)\".*/\1/p" "$2" | tail -1; }

n=0
while IFS=$'\t' read -r id name; do
  in="$SRC/$name"
  ffmpeg -nostdin -hide_banner -y -i "$in" -af "$MONO,$TRIM,loudnorm=I=${TARGET_LUFS}:TP=${TP}:LRA=${LRA}:print_format=json" -f null - 2> "$tmp/p1.log" || { echo "FAIL pass 1: $name" >&2; tail -5 "$tmp/p1.log" >&2; exit 1; }
  mi="$(field input_i "$tmp/p1.log")"; mtp="$(field input_tp "$tmp/p1.log")"; mlra="$(field input_lra "$tmp/p1.log")"
  mth="$(field input_thresh "$tmp/p1.log")"; moff="$(field target_offset "$tmp/p1.log")"
  if [ -z "$mi" ] || [ -z "$mth" ] || [ "$mi" = "-inf" ]; then echo "FAIL: no loudness measured for $name (silent clip?)" >&2; exit 1; fi
  ffmpeg -nostdin -hide_banner -y -i "$in" -af "$MONO,$TRIM,loudnorm=I=${TARGET_LUFS}:TP=${TP}:LRA=${LRA}:measured_I=${mi}:measured_TP=${mtp}:measured_LRA=${mlra}:measured_thresh=${mth}:offset=${moff}:linear=true,$PAD" \
    -ar "$RATE" -ac 1 -c:a pcm_s16le "$tmp/out.wav" 2> "$tmp/p2.log" || { echo "FAIL pass 2: $name" >&2; tail -5 "$tmp/p2.log" >&2; exit 1; }
  mv "$tmp/out.wav" "$OUT/$id.wav"
  n=$((n + 1))
done < "$tmp/files.tsv"
echo "cleaned $n clips -> $OUT (originals untouched in $SRC)"
