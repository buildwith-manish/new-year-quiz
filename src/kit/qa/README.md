# kit/qa: render checks

Copied from ios-motion-kit (`main`, commit `abd5035`), paths unchanged. Pure TypeScript here (no React, no Node
APIs); `scripts/kit_*.mjs` and `.github/workflows/render-video.yml` run what they need on top of it.

## Owned scripts that use this module

- `scripts/kit_qa_common.mjs`: shared plumbing (CLI args, browser lookup, bundling, composition selection,
  `loadKit()` which compiles `src/kit/qa/index.ts` for Node).
- `scripts/kit_render.mjs`: renders a composition with a render profile (`draft`/`review`/`final`) or a
  `render-presets.json` preset, records timing in `out/kit-qa/timing-report.json`.
  ```bash
  node scripts/kit_render.mjs --preset preview --comp <id>
  node scripts/kit_render.mjs --preset final-4k --comp <id> --start 0 --end 2   # time a short slice
  ```
- `scripts/kit_preset_env.mjs <name>`: prints `preset_scale`/`preset_crf`/`preset_xp`/`preset_ab` for a
  `render-presets.json` preset, for `$GITHUB_OUTPUT`.
- `scripts/kit_ci_plan.mjs`: splits a composition into near-equal frame-range chunks for the render workflow's
  matrix, writes `total`/`fps`/`chunks` to `$GITHUB_OUTPUT`.

None of the motion kit's other `kit_*.mjs` checks (contact sheet, motion audit, safe-area, contrast, loudness,
layout lint, device-chrome lint) are copied: nothing here imports them. `kit_render.mjs` only needs
`RENDER_PROFILES`, `planRender` and `formatTable`.

## What's in the module (not all of it wired up to a script yet)

| Export | What |
| --- | --- |
| `sampleTimes`, `formatTimestamp`, `formatTable` | Sampling and report text |
| `diffFrames`, `findStaticStretches`, `STATIC_THRESHOLDS` | Motion audit |
| `qaSafeRect`, `safeOvershoot`, `mergeHits` | Safe area |
| `relativeLuminance`, `contrastRatio`, `parseCssColor`, `measureTextContrast`, `longestStableRun`, `toHex` | Contrast |
| `RENDER_PROFILES`, `planRender`, `motionBlurSamples` | Render profiles (used by `kit_render.mjs`) |
| `YOUTUBE_LOUDNESS`, `parseLoudnorm`, `judgeLoudness` | Loudness (`render-video.yml`'s -14 LUFS target matches `YOUTUBE_LOUDNESS`) |
| `QA_FIXTURE`, `qaMotionTime` | Known faults in the motion kit's own QA demo card (not copied here) |
| `loopLengthCheck`, `loopSeam` | Pure loop checks |
| `glassRetention`, `mapChartFeatures` | Glass-over-backdrop contrast check (`mapChartFeatures` needs map/chart theme colours this kit doesn't use) |

`safeArea.ts` and `glassBackdrop.ts` import from `../tokens` (already in this repo, byte-identical to the motion
kit at the same commit): `createTheme`, `helpers.safeRect`, `themes.ThemeName`, `types.{SafeKind, SafeRect, Theme,
GlassTierName}`, `contrast.{glassOver, parseColor, over, RGB}`.

## Render profiles

| | scale | fps | CRF / x264 | frames | audio | `motionBlurSamples` |
| --- | --- | --- | --- | --- | --- | --- |
| draft | 0.5 | 30 | 28 / veryfast | JPEG 80 | AAC 160k | 1 |
| review | 1 | 60 | 20 / fast | JPEG 92 | AAC 256k | 3 |
| final | 1 | 60 | 16 / slow | PNG | AAC 320k | 8 |

- Scale is relative to the composition. Compositions here are 2560x1440: a preset's `scale` of 1 is native 1440p,
  1.5 is 3840x2160 (4K) -- see `render-presets.json`.
- Frame rate is only ever reduced, by dropping whole frames.
- `kit_render.mjs` passes the profile and `motionBlurSamples` as `props.kitRender`; a composition can read it with
  `motionBlurSamples(props, fallback)` if it wants to turn blur down in draft.

## Example

```ts
import {diffFrames, findStaticStretches, measureTextContrast, qaSafeRect, safeOvershoot, sampleTimes} from '../kit/qa';
const samples = sampleTimes({duration: 10, fps: 60, every: 1});
const pairs = samples.slice(1).map((s, i) => ({from: samples[i].time, to: s.time, ...diffFrames(rgb[i], rgb[i + 1])}));
const holds = findStaticStretches(pairs, {minSeconds: 1});
const canvas = {width: 1280, height: 720, fps: 60};
const {rect} = qaSafeRect(canvas, undefined, 'midnight', 'title');
const outside = safeOvershoot({left: 4, top: 600, right: 300, bottom: 640}, rect, canvas);
const contrast = measureTextContrast(glyphPixels, 'rgb(255, 255, 255)');
console.log(holds, outside, contrast?.ratio);
```
(`rgb` and `glyphPixels` are frame data you supply.)
