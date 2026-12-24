import {VARIANT_NAMES, createQuizTheme} from '../../src/quiz/theme';

const colorToRgb = (c: string): [number, number, number] => {
  const rgbaMatch = c.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbaMatch) return [Number(rgbaMatch[1]), Number(rgbaMatch[2]), Number(rgbaMatch[3])];
  const clean = c.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((ch) => ch + ch).join('') : clean;
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const luminance = (c: string): number => {
  const [r, g, b] = colorToRgb(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a: string, b: string): number => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

let ok = true;
for (const name of VARIANT_NAMES) {
  const theme = createQuizTheme({variant: name});
  const bg = theme.quiz.color.bg;
  const fg = theme.quiz.color.text.primary;
  const cr = ratio(fg, bg);
  if (cr < 7) {
    console.error(`contrast_check: variant "${name}" primary/bg contrast ${cr.toFixed(2)} < 7`);
    ok = false;
  }
}
if (!ok) process.exit(1);
console.log(`contrast_check: OK (${VARIANT_NAMES.length} variants >= 7:1 primary text contrast)`);
