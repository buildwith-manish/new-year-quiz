# new-year-quiz (main): Guess the Movie, New Year 2027

1. Make images from `prompts/` and save as `public/movie/01A.png` ... `45C.png` (45 main). Five text-only bonus games (`src/ny/Bonus.tsx`) play after movies 10, 20, 30, 40 and 45.
2. `npm ci && npm run studio` to preview.
3. Actions > Render video (chunked): composition `MovieQuiz`, preset `final-4k`.

## Voiceover

Save each clip as `public/voiceover/<id>.mp3` (or `.wav`). Ids and words are in `public/voiceover/lines.csv`; the same lines with emotion tags are in `docs/voiceover.txt`.

Nothing else to set up: clip lengths are measured at render time.

- `qNN_read` plays as the question appears, and the countdown starts when it ends.
- `qNN_reveal` plays with the answer; the answer stays up longer if the clip needs it.
- Bonus games (`bN_intro`, `bN_reveal`) work the same way. Title cards also stretch to fit their clip.
- `hype1`-`hype4` play during the countdown. Missing clips are skipped.
Would You Rather is on branch `would-you-rather-2`.

## Music

`public/music/background.mp3` loops under the whole video and dips while the voice speaks. Levels are `MUSIC` and `MUSIC_UNDER_VOICE` in `src/ny/Movie.tsx`.
