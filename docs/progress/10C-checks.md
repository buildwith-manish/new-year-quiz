# Task 10C — Episode checks (`scripts/checks`)

## What was built
8 generic check scripts under `scripts/checks/`:
- `check_no_legacy_imports.ts`: Enforces layer import rules and format isolation.
- `check_episode_data.ts`: Validates any episode JSON + builds its timeline.
- `layout_check.ts`: Checks prompt/answer length bounds.
- `voice_check.ts` & `voice_fit.ts`: Validates voice clip existence and timeline fit.
- `contact_sheet.ts`: Outputs midpoint frame numbers for every segment.
- `contrast_check.ts`: Verifies >= 7:1 primary text contrast across all theme variants.
- `watermark_check.ts`: Ensures no SF Pro, SF Symbols, or `Math.random` in `src/quiz`.
