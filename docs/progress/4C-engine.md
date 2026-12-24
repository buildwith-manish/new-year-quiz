# Task 4C Quiz engine

Owns `src/quiz/engine` and `tests/quiz`. No visuals, no React, no Remotion imports. Imports only `src/quiz/theme/variants`
(variant names). Pure: no randomness, no clock (a test greps the sources and checks the import rule).

## Files
| File | What |
| --- | --- |
| `schema.ts` | Episode JSON schema, `parseEpisode`, `parseSeasonPack`, `parseFormatManifest`, `parseBonusTypeManifest` |
| `errors.ts` | `EpisodeError` (all problems at once, each with its JSON path, "did you mean" hints) |
| `timings.ts` | `DEFAULT_TIMINGS` (seconds), `fitSlot`, sec/frame helpers |
| `timeline.ts` | `buildTimeline`, parts, `locate`, `phaseAt`, `phasesOf`, `remainingSec` |
| `cues.ts` | Typed sound cue list (`SOUND_CUE_KINDS`), `timerTicks` |
| `registry.ts`, `discover.ts` | Format and bonus type registries; bundle-time discovery |
| `index.ts` | Public API, `loadEpisode` (validate + build in one step) |

## Episode file
JSON, times in seconds. Full shape in the header of `schema.ts`; the test fixture is `tests/quiz/fixtures/episode.json`.
- `schema: 1`, `format`, optional `variant` (default: the format's), `title`, `subtitle`, `season {id, name, number, episode}`.
- `levels [{id, name, timerSec?, accent?}]`; questions of a level must be one block, in level order.
- `questions [{id, level, prompt, options?, answer, timerSec?, didYouKnow?, voice?, data?}]`: `answer` is an option index or
  the option text (multiple choice), else free text. `data` is passed through for the format.
- `bonus [{id, type, afterQuestion, title?, data?, timings?, voice?}]`: by type; phases and required data keys come from the type.
- `timings` (overrides the format's), `segments` toggles, `parts`, `voice` (hook, rules, levelCards, scoreCards, scoreboard, outro).
- Voice clip: `{"id", "sec"}` (measured length); any slot takes one clip or a list.
- Season pack: `{id, name, format, variant?, episodes: [...]}`; checks format/variant/season id agree, unique episode numbers.

## Timeline
hook, rules, per level (level card, questions with their bonus rounds right after, score card), scoreboard, outro.
Question phases: intro, read, timer, hold, reveal, dyk (only with a did-you-know). Bonus phases: from the type manifest.
- Voiced slot = max(min, clips + `voiceGapSec` between + `clipPadSec`); no voice = default. Timer and hold never stretch.
  Read floor with voice `readMinSec` 2.2 (gta6). Did-you-know = `dykLeadSec` + clip + pad. Outro voice ends before the end screen.
- Frames at 60 fps by default: constants round, clip-driven slots round up so a clip is never cut. Ranges contiguous, `to` exclusive.
- Order of precedence: engine defaults < format manifest < episode. Timer: question < level < timings.
- Parts: `{by: "level"}` (default: hook/rules go with level 1, bonus with its question's level, scoreboard/outro = "Finale") or
  `{maxSec}` (greedy, never splits a segment).
- Voice cues: `{id, sec, from, to, slot, segment}`, sorted; slot names like `q3.read`, `bonus.b1.intro`, `hook.2`.
- Sound cues: `transition, levelCard, questionIn, optionsIn, timerStart, tick, urgentTick, timeUp, reveal, dyk, bonusIn,
  scoreCard, scoreboard, outro, endScreen`. Kinds only, no files: `src/quiz/sound` maps them. A cue within `collideSec` of a
  voice start moves `nudgeSec` after it (nfl voiceTimeline); countdown ticks never move.

## Registries
- `src/quiz/formats/<name>/format.json`: `{name, variant, description?, timings?, segments?, parts?, bonusTypes?}`.
- `src/quiz/bonus/<type>/bonus.json`: `{type, description?, phases: [{id, sec, minSec?, voiced?, timer?}], dataKeys?}`.
- Name must equal the folder. Only direct children count. Manifests are JSON data, so the engine reads later folders
  without importing their code.
- Checked with a throwaway Remotion bundle (not committed): no folders -> empty registries; manifests -> found (nested ignored);
  bad manifest -> error naming the file. Two findings now in `discover.ts`: only a literal `require.context` is rewritten,
  and a context on a missing folder fails the build, so it scans `src/quiz` with a regex.
- In vitest/node the discovered registries are empty; tests build them from the file system (`tests/quiz/helpers.ts`).

## Defaults (seconds, from the guess-the-word timing files)
hook 6, rules 4, level card 3.5, intro 1, read 5.5 (min 2.2 with voice), timer 5, urgent 3, hold 0.3, reveal 2.5,
dyk 2.8 (lead 0.1), score card 5, scoreboard 20, outro 25 with a 15 s end screen, clip pad 0.3, voice gap 0.25, collide 0.1, nudge 0.2.

## Decisions to confirm
1. Manifests are JSON (not TS) so discovery never imports code from a later layer. Formats and bonus folders still own their code.
2. Bonus voice is per phase (`voice: {intro: clip}`), only on phases the type marks `voiced`.
3. "Season pack" read as a file of several episodes of one format/variant plus per-episode `season` info. Say if you meant something else.
4. Rules/settings card is one segment before level 1 (dontsay settings card); there is no per-level rules card.
5. Did-you-know is its own phase after the reveal (gta6), not the tail of the reveal (nfl).
6. A level card for level 1 is on by default; `segments.firstLevelCard: false` gives the nfl layout.
7. Not done: chapters, runtime targets, hook beats, scoreboard/outro inner plans (rank steps, asks). These are per-format.

## Verified
- `npm run typecheck`, `npm run test:unit` (all suites; 81 new tests in `tests/quiz`), `ChristmasMovie` thumbnail renders
  (with the pre-installed Chromium via `--browser-executable`: the sandbox cannot download Remotion's).
- Not verified: nothing renders from the engine yet (no visuals in this task); CI result after push is in the report.
