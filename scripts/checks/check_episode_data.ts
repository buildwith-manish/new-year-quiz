import fs from 'node:fs';
import {buildTimeline, parseEpisode} from '../../src/quiz/engine';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npx tsx scripts/checks/check_episode_data.ts <episode.json>');
  process.exit(1);
}
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const ep = parseEpisode(raw, {source: file});
const tl = buildTimeline(ep);
console.log(`check_episode_data: OK (${ep.title}, ${ep.questions.length} questions, ${tl.totalFrames} frames)`);
