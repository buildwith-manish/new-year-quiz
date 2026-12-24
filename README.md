# new-year-quiz

Would You Rather? New Year 2027 Party Edition (45 questions), built on ios-quiz-kit.

## Steps
1. Generate the images from the files in `prompts/` and save them as `public/newyear/01A.png` ... `45B.png`.
2. `npm ci && npm run check:images`
3. Preview with `npm run studio` (composition `NewYearWYR`).
4. Render in 4K: GitHub Actions > "Render video (chunked)" > composition `NewYearWYR`, preset `final-4k`. Or locally: `npm run render`.
5. Thumbnail: `npx remotion still src/index.ts NewYearThumbnail out/thumb.png`

Edit text and timing in `episodes/new-year.json`. Voiceover lines are in `docs/voiceover-script.md`.
