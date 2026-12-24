# new-year-quiz (main): Guess the Movie, New Year 2027

1. Make images from `prompts/` and save as `public/movie/01A.png` ... `45C.png` (45 main). Five text-only bonus games (`src/ny/Bonus.tsx`) play after movies 10, 20, 30, 40 and 45.
2. `npm ci && npm run studio` to preview.
3. Actions > Render video (chunked): composition `MovieQuiz`, preset `final-4k`.

Voiceover (intro, round cards, answers, bonus games, outro) is in `public/voiceover/`. Edit lines and rebuild with `scripts/voiceover.py`.
Would You Rather is on branch `would-you-rather-2`.
