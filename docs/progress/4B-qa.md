# Task 4B Quality checks

## Copied (ios-motion-kit main, commit abd5035)
- `scripts/`: `kit_safe_area_check`, `kit_contrast_check`, `kit_motion_audit`, `kit_contact_sheet`, `kit_loudness`,
  `kit_release_check` (+ `_lib`), `kit_size_guard`, `kit_qa_page`, `kit_qa_sampled`. `kit_qa_common` and
  `src/kit/qa` were already here (task 3C).
- Needed by the release check: `kit_layout_lint` (+ `_rules`, `.config.json`), `kit_banding_check`,
  `pipeline/{cues_check,cues_lib,lib}.mjs` and their three JSON files.
- `.github/workflows/qa.yml` (manual only). Default entry `src/index.ts`.

## Changes from the source
- Release check: `data-check` and `figures-check` removed (7 checks remain).
- Size guard: data manifest and map data rules removed; the generated-music rule stays.
- Banding fixture: `src/kit/demo/{bandingEntry,BandingDemo}.tsx` merged into `scripts/kit_banding_entry.tsx`,
  at 2560x1440 instead of 1920x1080 (not covered by `tsc`, which does not include `scripts/`).
- Thresholds unchanged. The workflow overrides none (the motion kit's `reusable-qa.yml` ran the motion audit with
  looser `--fps 5 --scale 0.15 --min-static 2`; not used here).
- Not copied: `releaseCheck.test.ts` (`tests/` is not owned by this task).

## Use
```bash
node scripts/kit_safe_area_check.mjs --comp <id>      # also contrast_check, motion_audit, contact_sheet, loudness
node scripts/kit_release_check.mjs --project <video.project.json> --master <file.mp4>
node scripts/kit_size_guard.mjs
```

## Results on this commit
| check | target | result |
| --- | --- | --- |
| safe area, layout lint | AudioDemo | pass |
| contrast | AudioDemo | FAIL: title "Audio demo" 3.89:1, needs 4.5:1 |
| motion audit | AudioDemo | FAIL: static 8.9 s to 10.9 s |
| loudness | AudioDemo mix | FAIL: -26.8 LUFS, target -14 (the raw mix; `render-video.yml` normalises the final file) |
| banding | fixture | pass |
| size guard | repo | FAIL: `public/thumbs/christmas-movie/xmas-1.png`, `xmas-2.png` are over 1 MB |
| contact sheet | AudioDemo | produced |

## Open points
- The release check needs `cues.json` (voiceover pipeline) next to the project. No quiz video has one yet, so it
  reports NOT READY until one exists or the owner decides to drop `cues-check`.
- `src/kit/qa/README.md` still says these scripts are not copied (not owned by this task).
- No `package.json` script aliases (not owned).

## Not verified
- `qa.yml` has not run on GitHub Actions, including the master artifact download.
- Checks were run on AudioDemo only (plus the banding fixture), with the preinstalled headless shell.
- The release check was run with a generated sine-wave master, not a real video.
