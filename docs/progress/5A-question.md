# Task 5A Question parts

Owns `src/quiz/components/question` and `src/demo/question`. Imports only `src/kit`, `src/quiz/theme` (nothing from the engine was needed) and itself. A test greps the sources for the layer rule, for randomness and the wall clock, for hex colours and for Apple font names.

All times are seconds on the scene clock (`t`, or the current frame / fps when `t` is omitted). Sizes are 1280x720 reference units. Springs, enter/leave and stagger come from `src/kit/motion` through the theme's `motion` tokens. Colours come from the theme, the level accent (a prop) or another prop.

## Files
| File | What | Source (guess-the-word) |
| --- | --- | --- |
| `Timer.tsx` | `Timer` with `variant`: `ring`, `island`, `bar`, `pill`, `number` (each also exported alone) and `UrgentEdge` | nfl `TimerRing`, search-history `TimerBar`, us-states `TimerRing`, dontsay `CountdownNumber`, christmas `TimerToPill` |
| `timerMath.ts` | `timerMath` (seconds, urgent window as input), `pillPlan` | nfl `timerMath`, christmas `timerPlan` |
| `ChoiceChip.tsx` | glass chip: idle, tremble, greyed, correct; continuous `grey` and `highlight` | gta6 `ChoiceChip` |
| `reveal.ts`, `RevealEngine.tsx` | `optionStatesAt` (any option count), `REVEAL_DEFAULTS`, the chip list | gta6 `RevealEngine` |
| `AnswerCard.tsx` | title, badge, lines that appear when spoken | search-history and us-states `AnswerCard` |
| `AnswerPicture.tsx` | picture on a card with a caption box | search-history `AnswerPicture` |
| `ClueReveal.tsx` | tiles glide, full bar flashes, bar morphs into the answer pill, tiles pulse; `revealBeats` for the sound layer | christmas `MovieReveal` |
| `GlassTile.tsx`, `ClueImage.tsx` | frosted clue tile and its image | christmas |
| `HintEmoji.tsx` | emoji tiles, any count | search-history `HintEmoji` |
| `common.ts`, `index.ts` | helpers, public API | |

Demo: `Question-<variant>[-portrait]` (timers, chips, reveal) and `QuestionAnswers-<variant>[-portrait]` (card, picture, hint, clue reveal). Content is in `src/demo/question/episode.ts`; the pictures are flat SVG data URIs drawn there.

## What changed from the sources
- 30-tick numbers divided by 30; 1920x1080 sizes were already rewritten in 1280x720 units.
- Springs and enters are the kit's `iosSpring`/`enter`/`leave`. The old per-branch spring presets are gone. Where a source used a bounce ("pop") the kit's `bounce: 0.15` is used.
- Components take a `theme` and a clock; they do not import a branch `system.ts`. Chip and answer text use theme roles (`choice` when the variant has it, else `body`).
- Text that had to fit is fitted with `@remotion/layout-utils` (needs fonts loaded: `KitFontGate`). That replaces the DOM measuring `useFit`, `capital-fit` and `measure-dom`.
- Image paths are never built in a component (`staticFile('search/answers/...')`, the christmas clue index). The format passes a resolved `src`.
- Timers keep their box before `start` (`holdSpace`) so the layout does not move.
- `TimerRing` has `direction` `drain` (us-states) or `fill` (nfl), and `readyAt` for the get-ready entrance that was `TimerLead`.
- `TimerPill` segment colours: `colors` prop, else the accent blending to the theme alert colour (the old green-to-red and gold bonus ramps were hard-coded).

## Not copied, and why
- `TimerLead`'s "listening" stage and the voice indicator on us-states `AnswerCard` need `VoicePulse` / `VoiceBars`. Those are not in my list, so they are left out. `TimerLead`'s get-ready beat is `TimerRing readyAt`. Say if a voice indicator belongs to a later task.
- christmas `LightString`, bulb cues and sound ids (`cue`, `tickId`) in `TimerToPill` / `MovieReveal`: not question parts. `revealBeats` gives the sound task the times (`chime`, `pulse`, `full`).
- Nothing from the motion kit's `map`, `charts`, `scenes`, `data`, `device`, `hero3d`, `host` or `photos` was needed.

## Assets and licences
No asset files were copied. The island timer is drawn from shapes (no device art, no Apple marks). The demo art is our own flat SVG.
Emoji: `HintEmoji` names `"Noto Color Emoji"` and falls back to `sans-serif`; it never names Apple Color Emoji. No emoji font is bundled in this repo. The stills here drew glyphs from the renderer machine's installed font, so a format must bundle and load a licensed emoji face (Noto Color Emoji is published under the SIL OFL; confirm the licence file when it is added) before a final render. I did not verify which font this machine used.

## Checked
- `npm run typecheck`, `npm run test:unit` (all pass), one thumbnail rendered (`ChristmasMovie`).
- Rendered stills (landscape, scale 0.5) of `Question-gta6` while the timer ran and after the reveal, and `QuestionAnswers-christmas` for both parts. Found and fixed a number pill stuck on "1" after the clock ended.

## Not verified
- Portrait compositions are registered but I did not look at a portrait still.
- Not looked at in motion (no video render); the urgent vignette, digit swap and tremble were not inspected frame by frame.
- Only `gta6` and `christmas` variants were looked at, and only at 0.5 scale.
- CI after the push.

## Decisions to confirm
1. `Timer` is a union by `variant`; format code picks the variant. Sub-components are exported for direct use.
2. `AnswerCard` takes generic `lines` (`{label?, text, at?}`) instead of state-specific `capital`.
3. `ClueReveal` takes any number of tiles but is built for two; the bulb string is not part of it.
