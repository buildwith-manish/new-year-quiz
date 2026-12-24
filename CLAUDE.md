# ios-quiz-kit: RULES

A kit for many quiz videos in separate formats that must look and move consistently.

## Content vs components
- Nothing video-specific (titles, questions, names, counts, colours) is hard-coded in a component.
  It comes from the episode file or the format's theme variant.

## Layers
`src/kit` (from the motion kit) -> `src/quiz/theme` -> `src/quiz/engine` -> `src/quiz/components`, `screens`, `sound`, `bonus` -> `src/quiz/formats/<name>`

- A layer never imports from a layer after it.
- Formats never import each other.
- Details: `docs/architecture.md`.

## Sources of truth
- Look and layout: guess-the-word (dark iOS glass).
- All motion (springs, easing, camera, transitions, stagger): ios-motion-kit.
- `src/thumbnail` colours are for thumbnails only. Do not use them in video code.
- Do not break `src/thumbnail` or its workflow (`.github/workflows/render-thumbnail.yml`).

## Output and units
- Output 2560x1440 at 60 fps. Layouts are written in 1280x720 reference units (scale 2x).
- Time is in seconds. guess-the-word uses 30 ticks per second: divide by 30.
  Some files use 1920x1080 units: multiply by 2/3.

## Versions
- Remotion and every `@remotion/*` package stay at exactly 4.0.548. React 19.

## Copying from other repos
- Copy files. No submodule. Keep motion kit paths.
- Copy only what is imported. Skip demos and their tests. Trim `index.ts` exports.
- Never copy motion kit `map`, `charts`, `scenes`, `data`, `device`, `hero3d`, `host` or `photos` code.
  If something needs it, stop and ask.
- Read-only sources (never push to them):
  - buildwith-manish/ios-motion-kit (main)
  - buildwith-manish/guess-the-word, branches search-history, us-states, gta6-quiz, nfl-quiz, dontsay-quiz, christmas-quiz
    (read with `git show origin/<branch>:<path>`). Do not use its `main` or `pixelated-quiz` branches.

## Assets
- No Apple logos, real app icons, SF Pro, SF Symbols, or unlicensed art or music.
- Check the licence of every asset you copy.

## Purity
- Components are pure functions of the frame. No `Math.random`, no wall clock (`Date.now`, `new Date()`, `performance.now`).

## Ownership
- Edit only the folders your task owns.
- Each demo or format has its own `register.tsx` (default-exports a component that renders its `<Composition>`/`<Still>`).
  `src/Root.tsx` auto-discovers every `src/**/register.tsx`. Do not edit Root.
- Notes go in `docs/progress/<task>.md`.

## Git
- Work on `main`, push directly to `main`. No branches, no pull requests, never force-push.
- Before pushing: `npm run typecheck`, `npm run test:unit`, render one thumbnail.
- Then `git pull --rebase origin main` and `git push origin main`; if rejected, repeat.
- On a conflict in a file you do not own, stop and tell the owner.
- After pushing, check CI. Report changes, commit hash, and anything not verified.
- Never write tokens or credentials into the repo or the git remote URL.
