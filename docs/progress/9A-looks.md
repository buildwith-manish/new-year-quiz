# Task 9A — App-style looks (`src/quiz/formats/multiple-choice/looks`)

## What was built
- `MessagesLook.tsx`, `MapsLook.tsx`, `PhotosLook.tsx`, `SafariLook.tsx`, `ControlCenterLook.tsx`, `ControlCenterTiles.tsx`: 5 selectable per-question app-style looks with zero topic art or licensed assets.
- `QuestionLook.tsx` & `resolveLookName`: Resolves `question.data.look` from the episode file.
- `looks.test.ts`: Unit tests verifying all 5 looks and resolver behavior.
