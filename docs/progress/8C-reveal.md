# Task 8C — Shape and picture reveal (`src/quiz/formats/reveal`)

## What was built
- `format.json`: Format manifest (`reveal`, `base` variant).
- `states-geo.json` & `scripts/build-states-geo.js`: Copied from `us-states` (US Census Bureau cartographic boundaries via `us-atlas`).
- `StateShape.tsx`, `EmojiFill.tsx`, `CropMask.tsx`, `PixelReveal.tsx`, `MiniMap.tsx`, `FlyIn.tsx`: Pure frame-driven reveal primitives supporting `shape`, `pixel`, and `crop` modes for states or arbitrary images/SVG paths.
- `RevealRound.tsx`, `RevealEpisode.tsx`, `sample.ts`, `register.tsx`, `reveal.test.ts`.
