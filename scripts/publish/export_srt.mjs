#!/usr/bin/env node
/** Export a JSON array of {startSec, endSec, text} cues to an .srt file. */
import fs from 'node:fs';
import {cuesToSrt} from './srt_lib.mjs';

const [, , inputPath, outputPath] = process.argv;
if (!inputPath || !outputPath) {
  console.error('Usage: node scripts/publish/export_srt.mjs <cues.json> <out.srt>');
  process.exit(1);
}
const cues = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
fs.writeFileSync(outputPath, cuesToSrt(cues), 'utf8');
console.log(`Wrote ${cues.length} cues to ${outputPath}`);
