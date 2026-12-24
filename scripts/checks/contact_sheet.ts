import fs from 'node:fs';
import {buildTimeline, parseEpisode} from '../../src/quiz/engine';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npx tsx scripts/checks/contact_sheet.ts <episode.json>');
  process.exit(1);
}
const ep = parseEpisode(JSON.parse(fs.readFileSync(file, 'utf8')), {source: file});
const tl = buildTimeline(ep);
const picks = tl.segments.map((s) => ({
  kind: s.kind,
  frame: Math.round((s.from + s.to) / 2),
}));
console.log(JSON.stringify({title: ep.title, totalFrames: tl.totalFrames, picks}, null, 2));
