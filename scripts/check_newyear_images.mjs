import {readdirSync} from 'node:fs';

const have = new Set(readdirSync('public/newyear').filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => f.split('.')[0].toUpperCase()));
const missing = [];
for (let n = 1; n <= 45; n++) for (const s of 'AB') {
  const id = String(n).padStart(2, '0') + s;
  if (!have.has(id)) missing.push(id);
}
console.log(missing.length ? `Missing ${missing.length} of 90: ${missing.join(' ')}` : 'All 90 images present.');
process.exit(missing.length ? 1 : 0);
