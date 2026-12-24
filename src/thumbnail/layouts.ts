export type LayoutName = 'two' | 'three' | 'one' | 'versus' | 'split' | 'four';

type Slot = {x: number; w: number};
export type Layout = {
  n: number;
  top?: number;
  h?: number;
  slots: Slot[];
  op?: {x: number; w: number; t: string; fs?: number};
  q?: {x: number; w: number; fs: number};
  labels?: boolean;
};

export const DEFAULT_TOP = 235;
export const DEFAULT_H = 380;

/** All geometry lives here, on the 1280x720 grid (same numbers as the HTML templates). */
export const LAYOUTS: Record<LayoutName, Layout> = {
  // two items joined by "+"
  two: {n: 2, top: 225, h: 400, slots: [{x: 142, w: 450}, {x: 687, w: 450}]},
  // a + b + c = ?
  three: {
    n: 3,
    slots: [{x: 20, w: 260}, {x: 280, w: 260}, {x: 540, w: 260}],
    op: {x: 810, w: 80, t: '='},
    q: {x: 900, w: 340, fs: 340},
  },
  // one item and a big "?"
  one: {n: 1, slots: [{x: 140, w: 480}], q: {x: 700, w: 440, fs: 420}},
  // A VS B
  versus: {
    n: 2,
    slots: [{x: 90, w: 380}, {x: 810, w: 380}],
    op: {x: 570, w: 140, t: 'VS', fs: 120},
  },
  // headline on the left, one big subject on the right
  split: {n: 1, top: 40, h: 640, slots: [{x: 700, w: 520}]},
  // four options labelled A B C D
  four: {
    n: 4,
    slots: [{x: 40, w: 300}, {x: 340, w: 300}, {x: 640, w: 300}, {x: 940, w: 300}],
    labels: true,
  },
};
