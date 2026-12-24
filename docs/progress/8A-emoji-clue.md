# Task 8A — Emoji and picture clue (`src/quiz/formats/emoji-clue`)

## What was built
- `format.json`: Format manifest (`emoji-clue`, `warm` variant, default timings and segment toggles).
- `types.ts`: Generic `EmojiClueTile` (supports emoji glyphs or picture `src`), `EmojiClueData`, and `parseEmojiClueData`.
- `EmojiClueScene.tsx`: Pure frame-driven clue scene based on `christmas-quiz:src/xmas/scenes/MovieScene.tsx` with all Christmas/movie hard-coding removed. Supports emoji glass tiles or picture `ClueReveal`, wide-tracked caption with optional featured star, `TimerPill` morphing into the answer, and optional `DidYouKnowCard`.
- `EmojiClueEpisode.tsx`: Full episode runner using `Hook`, `RulesSheet`, `LevelCard`, `EmojiClueScene`, `ScoreCard`, `Scoreboard`, and `EndScreen`.
- `sample.ts` & `register.tsx`: Generic sample episode (food, film, phrase) registered as `Format-EmojiClue-Preview`.
- `emoji-clue.test.ts`: Manifest, timeline, and data parser unit tests.
