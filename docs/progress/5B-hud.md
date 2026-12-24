# Task 5B HUD, cards and notifications

## Owns
`src/quiz/components/hud`, `public/brand`, `src/demo/hud` (register.tsx: `Hud-<variant>` and `Hud-<variant>-portrait`, 2560x1440 / 1440x2560, 60 fps, 12 s).

## Ported (guess-the-word, read-only) -> `src/quiz/components/hud`
| Source | Now | Changes |
|---|---|---|
| nfl `ScoreHud` | `ScoreHud` | ring colours default to theme level accents; ring split via `ringTotals`; tween in seconds |
| gta6 `badges` (StreakChip, SpoilerBadge, FastestBadge) | `StatusPill` | one generic pill (`tint`, `filled`, `icon`, `lead`, `text`); names and strings are props |
| nfl `Chips` | `ToastChip`, `ChipRow`, `ChipStack`, `SourceLine` | nfl `data.ts` coupling removed (streak/did-you-know/rule text built by the format); `SourceLine` takes `text` and throws if empty |
| nfl `PointsPill` | `PointsPill` | seconds; values/colours are props; island morph kept |
| search `ProgressDots` | `ProgressDots` | `colorOf` prop, theme sizes, no clock hook |
| dontsay `HeartsPill` | `LivesPill` | count and label are props |
| nfl `DidYouKnowCard`, `FrostCard`, `NotificationBanner`, `LockNotification`; gta6 `ReminderCard` | same names | `FrostCard` is built on the theme `glassPanel`; texts, level and timings are props; banner title blur defaults to 0 |
| search `QuizMatrixBadge`, `badge-motion` | `QuizMatrixBadge`, `badgeMotion` | still logo only (sprite sheet path dropped); words and logo path are props |
| us-states `StrokeIcon` | `StrokeIcon` | the kit has no icon set, so the bell path stays here (own drawn path) |

All motion uses `src/kit/motion` (`iosSpring`, `SPRING`, `iosEase`, `staggerDelay`). The guess-the-word springs (`springAt`, `popAt`, `springOver`) were replaced with kit springs, so timings differ slightly from the sources. Ticks became seconds (/30), 1920x1080 values became reference units (x2/3).

## Not ported
- `BloomLayer` and `EdgeGlow` (nfl): not in my folders; `PointsPillGlow` (red edge glow) is dropped with them. If wanted, it needs an owner for a shared glow component.
- gta6 `hudCounts.ts` (counted gta6 items).

## Asset: `public/brand/quiz-matrix-bulb.png`
128x128 PNG, the Quiz Matrix channel mark. Identical file (md5 85cfdb4a...) on us-states, nfl-quiz, gta6-quiz, dontsay-quiz, christmas-quiz. It is the channel's own brand mark, no third-party logo. **Not verified:** the repo has no licence or provenance file for it (the us-states source `icon_B_bolt_bulb.png` suggests it was generated). Please confirm you own the rights. It is 128 px, so it is soft above about 64 px on screen.

## Checked
`npm run typecheck`, `npm run test:unit`, demo stills (landscape), one thumbnail render. Thumbnail check used ChristmasMovie (GuessTheWord fails on main too: its clue images are missing from public/thumbs). Not checked: portrait stills, the other variants, the lock notification still, CI after push.
Rendering here needed `--browser-executable` (sparticuz chromium) because remotion.media is not reachable.
