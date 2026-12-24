import fs from 'node:fs';
import path from 'node:path';
import {parseEpisode, type VoiceClip} from '../../src/quiz/engine';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npx tsx scripts/checks/voice_check.ts <episode.json>');
  process.exit(1);
}
const ep = parseEpisode(JSON.parse(fs.readFileSync(file, 'utf8')), {source: file});
const clips: VoiceClip[] = [
  ...ep.voice.hook,
  ...ep.voice.rules,
  ...Object.values(ep.voice.levelCards).flat(),
  ...Object.values(ep.voice.scoreCards).flat(),
  ...ep.voice.scoreboard,
  ...ep.voice.outro,
  ...ep.questions.flatMap((q) => [...q.voice.intro, ...q.voice.read, ...q.voice.reveal, ...q.voice.dyk]),
];
const missing = clips.filter((c) => !fs.existsSync(path.resolve('public', c.file)));
if (missing.length > 0) {
  console.error(`voice_check: ${missing.length} missing voice files`);
  process.exit(1);
}
console.log(`voice_check: OK (${clips.length} voice clips checked)`);
