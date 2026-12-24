import type {Rect} from '../../kit/transitions';
import {layoutOf, ref, type QuizTheme} from '../../quiz/theme';

export interface DemoRects {
  hud: Rect;
  question: Rect;
  number: Rect;
  list: Rect;
}

/**
 * Where the three panels of a demo scene sit, in canvas px, from the theme's layout box (reference units, scaled by
 * `ref`). `flip` swaps the question and number panels (and their sizes) so a matchedGeometry or numberMorph
 * transition has two different rects to morph between. A strip at the top is left free for the caption pill.
 */
export const demoRects = (theme: QuizTheme, flip = false): DemoRects => {
  const L = layoutOf(theme);
  const {space, radius} = theme.quiz;
  const gap = space.md;
  const portrait = theme.quiz.orientation === 'portrait';
  const left = L.content.left;
  const w = L.content.w;
  const top = L.content.top + L.hudH + gap;
  const h = L.content.bottom - top;
  const r = (n: number) => ref(theme.canvas, n);
  const box = (x: number, y: number, bw: number, bh: number, rad?: number): Rect => ({x: r(x), y: r(y), width: r(bw), height: r(bh), radius: rad === undefined ? undefined : r(rad)});

  const hud = box(left, L.content.top, w, L.hudH);
  let question: Rect;
  let number: Rect;
  let list: Rect;
  if (portrait) {
    const h1 = h * 0.3;
    const h2 = h * 0.26;
    const first = box(left, top, w, flip ? h2 : h1, radius.card);
    const second = box(left, top + (flip ? h2 : h1) + gap, w, flip ? h1 : h2, radius.card);
    question = flip ? second : first;
    number = flip ? first : second;
    list = box(left, top + h1 + h2 + 2 * gap, w, h - h1 - h2 - 2 * gap, radius.panel);
  } else {
    const h1 = h * 0.62;
    const wide = (w - gap) * 0.6;
    const narrow = w - gap - wide;
    question = box(flip ? left + narrow + gap : left, top, wide, h1, radius.card);
    number = box(flip ? left : left + wide + gap, top, narrow, h1, radius.card);
    list = box(left, top + h1 + gap, w, h - h1 - gap, radius.panel);
  }
  return {hud, question, number, list};
};
