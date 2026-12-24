# Task 3C Export

## Copied (ios-motion-kit main, commit abd5035), paths unchanged
- `src/kit/qa/` in full: `contrast.ts`, `fixtures.ts`, `glassBackdrop.ts`, `index.ts`, `loop.ts`, `loudness.ts`,
  `motion.ts`, `profiles.ts`, `safeArea.ts`, `sampling.ts`. `safeArea.ts` and `glassBackdrop.ts` import from
  `../tokens/*`, already in this repo and byte-identical to the motion kit at this commit (diffed before copying).
  README trimmed to what this repo actually has wired up (see "Not copied" below).
- `scripts/kit_render.mjs`, `scripts/kit_preset_env.mjs`, `scripts/kit_qa_common.mjs`, `scripts/kit_ci_plan.mjs`.
  One change: `kit_qa_common.mjs`'s `DEFAULT_ENTRY` was `src/kit/demo/entry.tsx` (a motion-kit-only demo path,
  not copied here); changed to `src/index.ts`, this repo's real entry (also the task's instruction).

## Not copied
Every other `kit_*.mjs` QA script (contact sheet, motion audit, safe-area/contrast *checks*, layout lint,
device-chrome lint, font check) and `tests/kit/*` for `qa`: nothing here imports them, and they are a different
task's scope. `kit_render.mjs` only needs `RENDER_PROFILES`, `planRender`, `formatTable` from the qa module; the
rest of the module (safe area, contrast, loudness judging, motion audit, loop checks, glass-backdrop contrast) is
copied because the whole directory was assigned to this task, but is not exercised by anything here yet.

## render-presets.json
Compositions in this kit are authored at 2560x1440 (not the motion kit's 1920x1080), so scale is relative to that:
- `preview`: draft profile, scale 0.5 -> 1280x720.
- `final-1440`: final profile, scale 1 -> native 2560x1440.
- `final-4k`: final profile, **scale 1.5 -> 3840x2160** (as asked; the motion kit's own `final-4k` uses scale 2
  because its compositions are 1920x1080).

## `.github/workflows/render-video.yml`
Built from ios-motion-kit's `reusable-render.yml` (plan -> chunked matrix render -> one audio job -> concat with
two-pass loudnorm, chunk caching, resumable via `resume_from_run`) and guess-the-word's
`dontsay-quiz:.github/workflows/render-video.yml` (save each chunk as an artifact before merging, frame-count and
audio-length checks, cleanup job that deletes chunk/audio artifacts once the final video is saved and uploaded).

Differences from `reusable-render.yml`, as asked:
- Not a reusable (`workflow_call`) workflow: a plain `workflow_dispatch` with inputs `composition` (required) and
  `preset` (default `final-1440`), plus `chunk_frames`, `frames` (short test range), `lufs` (default -14),
  `true_peak` (default -1, matching `qa.YOUTUBE_LOUDNESS`), `output_name`, `force_rerender`, `resume_from_run`.
- No `KIT_TOKEN`, no `submodules: recursive` checkout, no `kit_fetch_data.mjs` / `data_tags` step: everything this
  kit renders (kit code, quiz theme, SFX) already lives in this repo, copied in by earlier tasks, not pulled in as
  a private submodule or a data release.
- Frame-count check per chunk (`ffprobe ... nb_read_packets` against the expected `end - start + 1`) and again on
  the joined video against the plan's `total`, plus the audio-length check against the video length (both the
  per-job check in `audio` and the final check in `concat`, as in `dontsay-quiz`).
- Loudness: two-pass `loudnorm` to `-14` LUFS / `-1` dBTP (the inputs' defaults), same measure-then-apply approach
  as `reusable-render.yml`'s `concat` job.

## Tested
- `npm run typecheck`, `npm run test:unit` (121 tests, including the new `src/kit/qa/qa.test.ts`: sampling,
  `planRender` including the 1.5x -> 3840x2160 case, loudness parsing/judging against -14 LUFS, motion-audit
  static-stretch detection, safe-area overshoot, contrast ratio, loop checks).
- `ChristmasMovie` thumbnail still renders (byte-identical to the one already committed).
- Ran `kit_render.mjs` and `kit_ci_plan.mjs` for real, with the sandbox's preinstalled Playwright headless shell
  as `KIT_CHROME` (Remotion's own browser download is blocked here; `.github/workflows/render-video.yml` doesn't
  need `KIT_CHROME`, it installs the system browser dependencies and lets Remotion's CLI find its own browser, the
  same way `render-thumbnail.yml` already does):
  `node scripts/kit_render.mjs --preset preview --comp AudioDemo --start 0 --end 1` rendered a real 30-frame mp4
  and wrote `out/kit-qa/timing-report.json`.
  `node scripts/kit_ci_plan.mjs --comp Visual-Finish --chunk-frames 60` planned 3 pieces of up to 60 frames for a
  180-frame composition.

## Not verified
- `render-video.yml` itself has not been run in GitHub Actions (this environment can reach GitHub over git, but
  the workflow runs on a hosted runner, not here). The chunk-render step, the per-chunk frame-count check, the
  audio-length check and the two-pass loudnorm mux are the same commands already exercised directly above and in
  the existing `render-thumbnail.yml`/`reusable-render.yml`/`dontsay-quiz` workflows, but the full matrix,
  caching, resume-from-run, and cleanup steps have not been exercised end to end in CI.
- Nobody has watched a 4K (`final-4k`, scale 1.5) render; only the 3840x2160 arithmetic and `planRender`'s
  even-size check are covered by the unit test.
