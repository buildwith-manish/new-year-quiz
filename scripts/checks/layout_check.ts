import fs from 'node:fs';
import {parseEpisode} from '../../src/quiz/engine';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npx tsx scripts/checks/layout_check.ts <episode.json>');
  process.exit(1);
}
const ep = parseEpisode(JSON.parse(fs.readFileSync(file, 'utf8')), {source: file});
const warnings: string[] = [];
for (const q of ep.questions) {
  if (q.prompt.length > 110) warnings.push(`${q.id}: prompt is ${q.prompt.length} chars (recommended <= 110)`);
  if (q.answer.length > 50) warnings.push(`${q.id}: answer is ${q.answer.length} chars (recommended <= 50)`);
}
if (warnings.length > 0) {
  console.warn('layout_check warnings:\n' + warnings.map((w) => `  - ${w}`).join('\n'));
} else {
  console.log(`layout_check: OK (${ep.questions.length} questions within bounds)`);
}
