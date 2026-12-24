# Architecture

The kit renders many quiz videos in different formats. They must look and move the same, so shared
code lives in layers and each format only supplies content and a theme variant.

## Layers (import direction: top to bottom)

```
src/kit                      motion primitives copied from ios-motion-kit (springs, easing, camera, transitions, stagger)
  v
src/quiz/theme               tokens: colours, type, spacing, glass materials (from guess-the-word). Variants per format.
  v
src/quiz/engine              timing, scheduling, episode schema, layout units, pure helpers
  v
src/quiz/components          reusable pieces (cards, timers, answer rows, ...)
src/quiz/screens             full-screen compositions of components
src/quiz/sound               sound cue timing and licensed audio
src/quiz/bonus               bonus-round pieces
  v
src/quiz/formats/<name>      one folder per format: register.tsx, episode files, theme variant
```

Rules:
- A layer imports only from layers above it (and from itself). `components`, `screens`, `sound` and `bonus` share one level: any import between them must be agreed in a later task's notes.
- Formats never import each other.
- `src/thumbnail` is separate and independent. It keeps its own colours and its own workflow.

## Content flow
Episode file (titles, questions, names, counts) + theme variant (colours) -> format -> screens -> components.
Components never contain video-specific literals.

## Output
- 2560x1440 at 60 fps. Layouts are authored in 1280x720 reference units and scaled 2x.
- Time is in seconds. Convert guess-the-word ticks (30/s) by dividing by 30; 1920x1080 units by 2/3.
- Components are pure functions of the frame: no `Math.random`, no wall clock.

## Registration
`src/Root.tsx` finds every `src/**/register.tsx` at bundle time (webpack `require.context`) and renders
its default export. A `register.tsx` default-exports a React component returning `<Composition>` or `<Still>`
elements. Composition ids must be unique across the project. Thumbnail presets stay registered by Root.

## Tooling
- Remotion and all `@remotion/*` at 4.0.548, React 19.
- `npm run typecheck` (tsc, includes `src` and `tests`), `npm run test:unit` (vitest; passes with no tests).
- CI (`.github/workflows/ci.yml`) runs both on every push to `main`.
- Frame rendering uses PNG (`setVideoImageFormat('png')`); thumbnail stills stay PNG.
- Installed for later tasks: `@remotion/bundler`, `renderer`, `fonts`, `layout-utils`, `esbuild`, `tsx`, `playwright-core`,
  `pngjs`, `pixelmatch`, `@sparticuz/chromium`.
