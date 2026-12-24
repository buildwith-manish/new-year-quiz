# Task 6A Standard screens

Owns `src/quiz/screens`, `src/quiz/bonus/shared`, `src/demo/screens`. Nothing else is edited.
Delivered in 3 parts, each pushed to `main` on its own, so another person or AI can continue from any part.

## Status
- [x] Part 1: shared helpers, Hook, RulesSheet, LevelCard, demo, tests
- [x] Part 2: ScoreCard, Scoreboard, Reminder, EndScreen (+ Rings helper)
- [x] Part 3: Wipe, SlotTransition, BonusWrapper, bonus round interface in `src/quiz/bonus/shared`, demo pages, final notes

## Conventions every screen follows (keep them in Parts 2 and 3)
- Props `{theme, frame, dur, level, variant?, ...data}`. `frame` is the local render frame (0 at the start of the screen),
  `dur` is the screen length in seconds. Every string, number and list comes from props (episode data or the format), never from the component.
- Time is seconds (`timeOf(theme, frame)`). Motion is only kit `iosSpring`, `SPRING`, `iosEase`, `staggerDelay` (`shared.ts`).
- Exit: `exitSpring(t, dur)` has settled exactly when `dur` ends, so a screen always closes with its segment.
- Colour only from `theme.quiz.color` and `levelStyle(theme, level)`; type only from `textStyle` roles; glass from `glassPanel`.
  `screens.test.ts` fails on a hex literal, `Math.random` or a clock call in any file of the folder.
- Layout in 1280x720 reference units, `layoutOf(theme)` for safe areas, works in portrait.
- `beats` helpers (`hookMarks`, `levelCardMarks`, `rulesSheetMarks`) return seconds from the screen start, for sound and voice cues.
- Screens import only from `src/kit` and `src/quiz/theme`. They do not import `src/quiz/components` (same level, needs agreement).
  Small pieces such as the glyphs and the notification banner are redrawn inside the screen folder.

## Part 1 (done)
- `shared.ts`: `clamp01`, `timeOf`, `springIn`, `exitSpring`, `screenPresence`, `riseStyle`, `SCREEN_OUT_SEC`, `LevelRef`.
- `Hook`: variants `lock` (blurred wallpaper, notification banner, then title) and `title` (title lockup alone). Props: title, subtitle, eyebrow, facts[], notification.
  Sources: nfl-quiz Hook.tsx, search-history SearchTitleLockup.tsx.
- `RulesSheet`: variants `sheet` (slides up over a dimmed screen) and `card` (centred). Rows `{icon, label, value}`, icons `rule|timer|hearts|points|info`
  drawn as strokes, note line. Source: dontsay-quiz SettingsSheet.tsx.
- `LevelCard`: variants `launch` (icon zooms from a home-screen grid) and `title` (text over the level backdrop). Sources: nfl-quiz LevelCard.tsx,
  dontsay-quiz levelCard.ts. The nfl hold/close timing was replaced by one exit spring ending at `dur`. The iris close is Part 3.
- Demo `src/demo/screens/register.tsx`: `Screens-<variant>-<hook|rules|level>` (+ `-portrait`), 2560x1440 at 60 fps, two variants back to back, 6 s.
  Invented content in `episode.ts`.

## Checks run for Part 1
- `npm run typecheck` clean, `npm run test:unit` 21 files / 291 tests pass.
- Thumbnail: `ChristmasMovie` renders (bundled chromium: `--browser-executable=/tmp/chromium --gl=swangle`, `LD_LIBRARY_PATH=/tmp:/tmp/al2/lib:/tmp/al2023/lib`).
  `GuessTheWord` and `DontSay` fail with "Thumbnail image missing" because `public/thumbs/...` images are not in the repo. Same on clean main, not caused by this task.
- Stills of `Screens-base-hook` (frame 150), `Screens-base-rules` (120), `Screens-base-level` (120) rendered and looked at: layout and colours fine. Motion was not played back as video, and the other variants and portrait were not looked at.

## Part 2 (done)
- `Rings.tsx`: `Rings` (concentric activity rings, outermost = first level, colour from `levelStyle`, up to ~4 levels) and `countUp`. Type `ScoreLevel {level, name?, done, total}`.
- `ScoreCard`: variants `rings` (rings + counter + one row per level) and `bars` (counter + a progress bar per level). Props: levels[], played, total, line?, heading?.
  Sources: nfl-quiz ScoreCard.tsx. The line is passed in (the spoken line); no copy in the component.
- `Scoreboard`: variants `rings` (rings beside the tier list) and `list` (one grouped glass list, rows drop in). Props: ranks[] best first `{name, range}`,
  levels?, heading?, footer?, firstAt?, stepSec?. All tiers are on screen from the start, dim; they light lowest to best (`rankLitAt`), then hold still
  (`scoreboardSettledAt`). Tier colours ramp across `theme.quiz.levels`. Sources: nfl-quiz Scoreboard.tsx, us-states StateScoreboard.tsx, dontsay-quiz RankCard.tsx.
  No map, confetti or glow pulse (the us-states map is not a kit piece).
- `Reminder`: variants `pill` and `banner`. Props: text, lead?, backdrop? (default false, it normally overlays the round), restSec. Source: search-history SearchReminder.tsx.
  The pill text is a prop (the source hard-coded it).
- `EndScreen`: variants `cards` (lines as a stack of notification cards) and `headline` (plain lines under a big headline). Props: eyebrow?, headline?, lines[] `{text, at, icon?}`,
  slots? (default true), slotLabel?, slotsAt?, fadeSec?. Everything is drawn in the top half; the bottom half holds only hairline guides for the platform's end-screen
  elements (`endSlots(theme)`, both orientations, a test checks they stay in the bottom half). Fades to black over the last `fadeSec`.
  Sources: nfl-quiz Outro.tsx (cards, icons redrawn as strokes), us-states StateEndScreen.tsx (slot positions). No confetti.
- Demo pages added: `score`, `board`, `reminder`, `end` (so `Screens-<variant>-<page>`, 7 pages). Invented content in `src/demo/screens/episode.ts`.
- Not copied: nfl-quiz sound cue/voice helpers (`scoreCardCues`, `outroVoice`, ...). Each screen exports `*Marks` in seconds instead; the sound layer maps them to cues.

## Checks run for Part 2
- `npm run typecheck` and `npm run test:unit` pass (see the commit). Stills looked at: `Screens-base-score` (150), `-board` (130), `-reminder` (100), `-end` (150): fine after two fixes
  (figures used the 150-unit `number` role, now `counter`; the scoreboard heading shared a row with the rings, now above them).
- Not looked at: portrait of the new screens, other variants, the `list`/`bars`/`banner`/`headline` variants, and motion as video.

## Notes for Part 3
- References for Part 2: nfl-quiz ScoreCard.tsx, Scoreboard.tsx, Outro.tsx; search-history SearchReminder.tsx; us-states StateScoreboard.tsx, StateEndScreen.tsx; dontsay-quiz RankCard.tsx.
- References for Part 3: search-history SearchIris.tsx; dontsay-quiz BonusWrapper.tsx; christmas-quiz SlotTransition.tsx.
- Bonus interface must match `BonusTypeManifest` / `BonusRound` in `src/quiz/engine/types.ts` (phases with `sec`, `minSec`, `voiced`, `timer`; `data`, `timings`, `voice` per round).
  Each bonus type folder has `bonus.json`; the component contract lives in `src/quiz/bonus/shared`.

## Part 3 (done)
- `Wipe`: variants `circle` (iris), `sweep`, `curtain`. Props: fromLevel, toLevel, dur, `under` (old screen), `over` (incoming screen, clipped to the revealed part). Progress is the kit `iosEase`, settled at `dur`. Exports `wipeClip`, `wipeProgress`, `wipeMarks`. Source: search-history SearchIris.tsx. Not copied: its HUD pill and plan-tick overlap (format-specific); pass the incoming round as `over`.
- `SlotTransition`: wrapper that fades in and settles out inside the slot, never changes its length. `slotTransitionCue(dur)` gives the sound second. Source: christmas-quiz SlotTransition.tsx (ticks -> seconds, smoothstep -> kit ease).
- `src/quiz/bonus/shared`:
  - `contract.ts`: `BonusRoundProps {theme, frame, round, manifest, phases, level}`, `BonusRoundComponent`, phase helpers (`phaseAtTime`, `phaseProgress`, `defaultPhaseTimes`, `phaseTimesFromFrames`, `roundDuration`, `phaseOrder`). `phases` are seconds on the round clock; use `phaseTimesFromFrames(seg.phases, segStartFrame, fps)` from the timeline. A bonus type folder holds `bonus.json` (registry) plus a component of type `BonusRoundComponent` reading only `round.data` (keys in `dataKeys`) and `round.title`.
  - `BonusWrapper`: backdrop, bonus pill (`theme.quiz.color.bonus`), pass-condition chip, slots `hud` (top-left) and `countdown(remainingSec)` (shown during the manifest's `timer` phase), `useBonus()` inside. Label and condition are props. Source: dontsay-quiz BonusWrapper.tsx; hearts, aurora, sfx and `Bonus` data types were not copied (HUD comes in through the slot).
- Demo pages `wipe` and `bonus` added (`Screens-<variant>-wipe|bonus`, + `-portrait`), invented content in `episode.ts`.
- Checks: typecheck clean, `test:unit` 307 pass, `ChristmasMovie` thumbnail renders. Wipe and bonus demo were not rendered or looked at; portrait and the `curtain` variant are untested visually.
