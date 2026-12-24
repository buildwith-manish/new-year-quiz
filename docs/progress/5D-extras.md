# Task 5D Info cards and visual extras

Source: guess-the-word `gta6-quiz:src/gta6/extras` (read with `git show`), made generic and data driven.
Owns `src/quiz/components/extras` and `src/demo/extras`. Nothing else was edited.

## Components (`src/quiz/components/extras`, exported from `index.ts`)
CounterTick, DateCard, DateChip, TimelineCard, TimelineLeak (shares `TimelineView`), ProfileCard and ProfilePair, SliderFill,
Waveform, PhotoGridTiles, Silhouette, DeviceIcons, PlainMap, MapPin, MapDropPin (with `DroppedPin` and `PinLabel` in `pinParts`).
Helpers: `dateFromText`, `extractDates`, `parseDate`, `counterValue`, `hash01`, `initialsOf`, `extraWindow`.
Not copied, as asked: MapCrop, MapOutline art.

## How they differ from the source
- Props: `{theme, frame, at, accent?}` plus their own. `frame` is the render frame (60 fps), `at` and every duration are seconds
  (ticks / 30). Positions and sizes are 1280x720 reference units (1920x1080 values x 2/3).
- Colour: `accent` (a hex, usually `levelStyle(theme, level).accent`) replaces the `level` prop. Everything else reads
  `theme.quiz.color`, `radius`, `glassPanel` and `textStyle`. No hex literal in a component (a test checks this).
- Motion: kit `iosSpring`, `SPRING`, `enter`, `staggerDelay` and `iosEase` only (`motion.ts`). The guess-the-word spring configs
  are not used. "snappy" = `SPRING.SNAPPY`; "bouncy" = `SPRING.SMOOTH` with `bounce: 0.3`. Stagger defaults to the theme's
  `motion.stagger` (tight for tiles, cards and pins, base for timeline nodes).
- Windowed extras (DateCard, DateChip, timelines) draw nothing outside `[at, at + dur)`, default 2.5 s. The source capped them
  under 3 s as a did-you-know rule; that cap is a format decision and is not in the kit.
- Spring-out: the out spring now has response 0.6 x the out length, so it has settled when the window ends (the source left
  about 5 % visible, then cut). A unit test covers it.
- Text uses theme roles (`body`, `label`, `caption`, `number`); weights are the bundled 400-700 (the source used 800).
- PlainMap: roads and towns are props (`roads`, `towns`) or generated deterministically from `seed` (`generateMapArt`). The
  source imported `scenes/looks/mapsArt`, which is not copied.
- DeviceIcons: kinds are generic shapes (`tower`, `slab`, `compact`, `desktop`) coloured from the theme; the source's console
  names and fixed colours are gone. Drawn from plain shapes, no logos.
- Silhouette: takes a `SilhouetteShape` (or a registered id). `silhouetteShapes.tsx` has one example shape (`alligatorShape`).
- MapDropPin: any number of labels, pin spots are a prop with a default spread (was four fixed spots).
- Dates in `dateText` match English month names only.

## Assets
No files copied, no images, no fonts, no audio. All art is SVG built from primitives (leak glyph, alligator, device shapes,
map lines are original, in guess-the-word). guess-the-word has no LICENSE file; the code is the repo owner's own.

## Demo
`src/demo/extras/register.tsx`: `Extras-<variant>-<page>` for every variant, pages `info`, `visual`, `maps`, 2560x1440, 60 fps, 3 s.
Content is in `episode.ts` (invented names and dates). Still: `npx remotion still src/index.ts Extras-base-info out/x.png --frame=105`.

## Checks
`npm run typecheck`, `npm run test:unit` (214 passed, 12 new in `extras.test.ts`), ChristmasMovie thumbnail rendered, demo stills
looked at for base and nfl. Not checked: motion over time (only frame 105 viewed), portrait, gta6 / dontsay / christmas stills.
