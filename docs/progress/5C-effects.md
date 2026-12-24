# Task 5C Effects, wallpapers and season packs

Owns `src/quiz/components/fx`, `src/quiz/seasons`, `src/demo/fx`. Nothing outside them was edited.

## What is here
| Piece | From | Where |
| --- | --- | --- |
| `EdgeGlow` | nfl-quiz `shared/EdgeGlow.tsx` | `components/fx` |
| `Shake` (+ `seeded`) | nfl-quiz `shared/Shake.tsx` | `components/fx` |
| `LowPowerTint` | nfl-quiz `shared/LowPowerTint.tsx` | `components/fx` |
| `BloomLayer` | nfl-quiz `shared/BloomLayer.tsx` | `components/fx` |
| `AuroraWallpaper` | dontsay-quiz `components/AuroraWallpaper.tsx` | `components/fx` |
| `ListeningGlow` | dontsay-quiz `components/ListeningGlow.tsx` | `components/fx` |
| `StateBackdrop` | us-states `components/StateBackdrop.tsx` | `components/fx` |
| `FilmAtmosphere` | us-states `StateAtmosphere.tsx` (renamed: kit already has `Atmosphere`) | `components/fx` |
| `VoiceBars`, `VoicePulse` | us-states `components/VoiceBars.tsx` | `components/fx` |
| `Snow`, `LightString`, `Vignette`, `FrameShimmer` | christmas-quiz `xmas/components/*` | `seasons/christmas` |
| `resolveSeasonPacks`, `SeasonBackdrop`, `SeasonOverlay` | new | `seasons/index.ts` |

## How the originals were changed
- **Props, not game modules.** Every component takes `theme: QuizTheme` and an optional `frame` (like `IosBackground`). Colours come from
  `theme.quiz.color` or from a prop (level accent from `levelStyle`). Only neutral `#FFFFFF` / `#000000` are literal (a test checks this).
- **Seconds, not ticks.** All `at`, `dur`, `wakeAt`... are seconds. Ticks were divided by 30 (`7 ticks` = `7/30 s`). Sizes are 1280x720 units
  scaled with `refScale(theme.canvas)`, so portrait works too.
- **Motion from the kit.** `springAt('smooth'|'snappy'|'bouncy')` became `iosSpring` with `SPRING.SMOOTH`, `SPRING.SNAPPY` (+ `bounce 0.15` for the
  bars). The aurora drift uses `idleDrift` (60 s loop).
- **Decoupled data.**
  - `VoiceBars`/`VoicePulse` took `states-voice-analysis.json` through `voiceLevelAt(file, tick)`. They now take `levels: {rate, values}`; the format
    loads its own analysis. Without levels the bars rest.
  - `BloomLayer` read the globals `finishBloom` / `finishStrength`. It now takes `strength` (default 0 = off).
  - `ListeningGlow` read `layout.waveform` of dontsay. It now takes `area {cx, top, height}` from the screen; `seed` replaces `round`.
  - `LightString` read `bulbColor/slotAt` (data.ts) and `LAYOUT.lights`. It now takes `bulbs: {color, emphasis?}[]`; count and colours come from the
    episode and variant. Geometry defaults live in `LIGHT_GEOMETRY`.
  - `FrameShimmer` default colour (soft gold) is now `theme.quiz.color.gold`; `frameRingStyle` + `FRAME_RING` replace `frameBorderStyle` so a screen can draw the same ring.
- **Photosensitivity kept.** EdgeGlow alpha caps (0.25 / 0.12), Shake max 3 Hz and the no-flicker rules are unchanged and tested.
- `FilmAtmosphere` grain re-seeds `grainHz` (30) times a second, so it no longer depends on the fps.

## Season packs (opt-in)
`resolveSeasonPacks(ids)` turns the pack ids an episode lists into layers. No ids means nothing is drawn. An unknown id throws with the known ids.
`SeasonBackdrop` (snow, vignette) goes right after the wallpaper and before content; `SeasonOverlay` (frame shimmer) goes inside a slot's scene.
Per-pack tuning (snow count, shimmer lap...) is optional and passed as `options.christmas`.

## Needs a decision (not mine to change)
1. **The episode schema has no field for packs.** `parseEpisode` rejects unknown keys, and `season` is the series season (`{id, name, number, episode}`),
   a different thing. For "opt-in from the episode file" the engine owner needs to add something like `packs?: string[]` (and `packOptions?`).
   Until then a format has to pass the ids itself. I did not touch `src/quiz/engine`.
2. **`seasons` imports `components/fx`** (`useFxClock`, `makeRandom`). They share one level and the architecture note asks for such imports to be agreed.
   Both folders are mine, so I made the call; say if you want the helpers moved.
3. **Not copied:** `LowPowerRing` (same file as `LowPowerTint`, needs `timerMath`, a timer piece), the `N OF 50` counter pill and `bulbCues` inside
   `LightString` (a glass HUD piece and a sound cue: they belong to components/sound). `Snow`'s `useXmasFrame` became the video frame.

## Assets and licences
No images, fonts, audio or icons were copied: every piece is code that draws with CSS and SVG. The source repos carry no LICENSE file; the code is the
repo owner's own. No Apple logos, SF Pro or SF Symbols are used.

## Demo
`Fx-Effects` (six effects in turn over the aurora wallpaper, backdrop blobs and film atmosphere) and `Fx-Christmas` (the pack, opted in through the
demo episode's `packs`), each also `-portrait`. 60 fps, 2560x1440. Demo text lives in `src/demo/fx/episode.ts`.

## Checks
- `npm run typecheck`, `npm run test:unit` (28 new tests: determinism, caps, shake rate, voice interpolation, pack opt-in, purity, import rules, no stray colours).
- Rendered with the bundled Chromium (`--browser-executable`, the Remotion browser download is blocked here): one thumbnail (ChristmasMovie) and frames
  of both demos at 50% scale. Edge glow, listening glow, bloom, snow, vignette, light string and shimmer were looked at.
- **Not verified:** `VoiceBars` on screen (a frame was rendered, not looked at), `FilmAtmosphere` grain (2.5%, not visible at 50% scale), portrait output,
  a full video render, motion over time (only single frames), and CI after the push.
