import fs from 'node:fs';
import path from 'node:path';

const FORBIDDEN = [
  {name: 'SF Pro font', re: /\bSF\s*Pro\b/i},
  {name: 'SF Symbols', re: /\bSF\s*Symbols\b/i},
  {name: 'Math.random in src/quiz', re: /\bMath\.random\s*\(/},
];

const walk = (dir: string): string[] => {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
};

const hits: string[] = [];
for (const file of walk(path.resolve('src/quiz'))) {
  const raw = fs.readFileSync(file, 'utf8');
  const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const rule of FORBIDDEN) {
    if (rule.re.test(codeOnly)) hits.push(`${path.relative(process.cwd(), file)}: ${rule.name}`);
  }
}

if (hits.length > 0) {
  console.error('watermark_check violations:\n' + hits.map((h) => `  - ${h}`).join('\n'));
  process.exit(1);
}
console.log('watermark_check: OK (no forbidden fonts, symbols, or Math.random in src/quiz)');
