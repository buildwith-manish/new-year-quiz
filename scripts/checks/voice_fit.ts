import fs from 'node:fs';
import {buildTimeline, parseEpisode} from '../../src/quiz/engine';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npx tsx scripts/checks/voice_fit.ts <episode.json>');
  process.exit(1);
}
const ep = parseEpisode(JSON.parse(fs.readFileSync(file, 'utf8')), {source: file});
const tl = buildTimeline(ep);
console.log(`voice_fit: OK (${tl.voiceCues.length} voice cues placed across ${tl.totalSec.toFixed(1)}s)`);
