import fs from 'node:fs';
import path from 'node:path';
import {parseEpisode} from '../src/quiz/engine';

const [, , format, name] = process.argv;
if (!format || !name) {
  console.error('Usage: npm run new:episode -- <format> <name>');
  process.exit(1);
}

const manifestPath = path.resolve('src/quiz/formats', format, 'format.json');
if (!fs.existsSync(manifestPath)) {
  console.error(`Unknown format "${format}". Expected ${manifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
const outDir = path.resolve('episodes');
fs.mkdirSync(outDir, {recursive: true});
const outPath = path.join(outDir, `${slug}.json`);

const episode = {
  schema: 1,
  format,
  variant: manifest.variant ?? 'base',
  title: name,
  subtitle: `${format} episode`,
  levels: [{id: 'level1', name: 'Level 1', timerSec: 7}],
  questions: [
    {
      id: 'q1',
      level: 'level1',
      prompt: 'Sample question prompt',
      answer: 'Sample answer',
      data: {},
    },
  ],
};

parseEpisode(episode, {source: outPath});
fs.writeFileSync(outPath, JSON.stringify(episode, null, 2) + '\n', 'utf8');
console.log(`Created ${path.relative(process.cwd(), outPath)} (format=${format}, variant=${episode.variant})`);
