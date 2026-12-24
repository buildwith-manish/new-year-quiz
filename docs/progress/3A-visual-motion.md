# Task 3A Visual motion

## Copied (ios-motion-kit main, commit abd5035), paths unchanged
- `src/kit/glass/` (Glass, glassStyle, liquid, index) + `liquid.test.ts` (imports adjusted).
- `src/kit/transitions/` (types, math, style, progress, effects, effectsMore, personality, MotionBlur, Layer, Matched, TransitionScene, hooks, audit, index). `matchedGeometry` and `numberMorph` come from here; kit `morph` is not copied.
- `src/kit/camera/` (types, noise, keyframes, lookAt, handheld, sample, canvas, CameraRig, Tilt3D, DepthLayers, RackFocus, hooks, moves, index).
- `src/kit/background/` (Atmosphere, focusPoints, index). Effects only: the quiz theme `IosBackground` stays the default background; nothing in the demo uses Atmosphere.
- `src/kit/finish/` (Finish, ChromaSplit, index) + `finishDither.test.ts` (import adjusted).
- Files unchanged from the motion kit. No local patches.
- Not copied: `transitions/MotionDemo.tsx`, `transitions/motionEntry.tsx` (demo; `MotionDemo` needs `scenes` and `styles`), every README (they describe the motion kit demos), motion kit tests that need other modules (`glassLoop` needs `qa`, `look` tests tokens).
- No new assets. These modules load no files and use no fonts of their own.
- Dependencies: only `kit/motion` and `kit/tokens`, both already in the repo. Nothing from map, charts, scenes, data, device, hero3d, host or photos is imported.

## Demo `src/demo/visual` (register.tsx)
Compositions at 2560x1440 / 60 fps, each also as `-portrait` (1440x2560). Props `variant` (default `base`) and `orientation`.
- `Visual-Camera` (10 s): kit `slowPush` push in (0.6-4.6 s), spring punch in on the number panel (5.2-5.75 s, response 0.4, no bounce, zoom 1.35, clamped so the backdrop edge never shows), hold, eased release.
- `Visual-Transitions` (21 s): all 10 kinds in kit order, 1.2 s hold + 0.8 s transition each, motion blur on. The number panel is a `MatchedElement` and swaps position between scenes, so `matchedGeometry` and `numberMorph` have something to morph.
- `Visual-Finish` (3 s): left half `Finish level="light"`, right half the same with `dither="banding-safe"` (amount 1.25, seeded by frame).
Stills: `npx remotion still src/index.ts Visual-Camera out/a.png --frame=345` (transitions: frame = segment x 120 + 96 is mid-transition).
Demo content and timing are in `episode.ts`; panel positions in `rects.ts`; the camera plan in `camera.ts`.

## Decisions to confirm
1. "Punch in" is not a named move in the motion kit (it has `slowPush`, `parallaxDrift`, `rackFocus`). The punch here is a demo-local keyframe plan built on the kit's `CameraRig` spring easing. If it should be a kit move, that is a change to `src/kit/camera`.
2. Dither amount: the kit's `banding-safe` profile is 1.25 LSB (2.5 only for the `final-4k` preset, which is not 2560x1440). The default profile is used.
3. `src/kit` has no `index.ts` (not owned); import from `kit/glass`, `kit/transitions`, `kit/camera`, `kit/background`, `kit/finish`.

## Checked
- `npm run typecheck`, `npm run test:unit` (95 tests; the demo test audits every transition kind x both canvases x normal/calm tier with the kit's `auditTransition`).
- Stills viewed: camera push and punch (landscape and portrait), all ten transitions mid-flight, finish split.
- Dither: at 2560x1440 the right half has about 1.9x the pixel-to-pixel variation of the left in a smooth dark region (0.56 vs 0.30), so it is active at its subtle level.
- Thumbnail ChristmasMovie rendered after the change.

## Not verified
- Full video renders (only stills). Motion blur on a 60 fps 2560x1440 render has not been timed.
- No banding measurement on a real exported video (the kit's banding check lives in `qa`, not copied).
- Punch in: the caption pill is outside the camera and can overlap zoomed content in portrait.
