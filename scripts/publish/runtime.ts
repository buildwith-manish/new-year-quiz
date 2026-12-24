import fs from 'node:fs';
import {buildTimeline, parseEpisode, timecode} from '../../src/quiz/engine';

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: npx tsx scripts/publish/runtime.ts <episode.json>');
  process.exit(1);
}
const raw = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const ep = parseEpisode(raw);
const tl = buildTimeline(ep);
console.log(`${ep.title}: ${tl.totalFrames} frames (${timecode(tl.totalSec)}) across ${tl.segments.length} segments`);
