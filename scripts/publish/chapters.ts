import fs from 'node:fs';
import {buildTimeline, parseEpisode} from '../../src/quiz/engine';
import {buildChapters, formatChaptersText} from '../../src/quiz/captions';

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: npx tsx scripts/publish/chapters.ts <episode.json>');
  process.exit(1);
}
const raw = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const ep = parseEpisode(raw);
const tl = buildTimeline(ep);
console.log(formatChaptersText(buildChapters(ep, tl)));
