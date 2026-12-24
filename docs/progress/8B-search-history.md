# Task 8B — Search history (`src/quiz/formats/search-history`)

## What was built
- `format.json`: Format manifest (`search-history`, `base` variant).
- `typing.ts`: Deterministic character cadence in seconds (`charSec`, `typedCharsAtSec`, `typingKeySoundSecs`, `typingDurationSec`) with word-synced key sound timestamps.
- `SearchBar.tsx`, `SearchStage.tsx`, `HintClue.tsx`: Glass search bar with blinking caret, recent searches stack, and progressive hint pill.
- `SearchRound.tsx` & `SearchHistoryEpisode.tsx`: Full question scene and episode runner.
- `sample.ts`, `register.tsx`, `search-history.test.ts`: Sample episode, Remotion preview `Format-SearchHistory-Preview`, and unit tests.
