import React from 'react';
import {ref} from '../../theme';
import {rgba} from '../../../kit/tokens';
import type {QuizTheme} from '../../theme';
import {hash01} from './util';

/** Map art lives in a 1920x1080 viewBox (the box is stretched to `width` x `height`). */
export const MAP_VIEW = {w: 1920, h: 1080} as const;

/** Invented, deterministic street art from a seed: gently curving roads and unnamed town dots. No real places. */
export const generateMapArt = (seed: string | number, roads = 9, towns = 14): {roads: string[]; towns: Array<[number, number]>} => {
  const at = (k: number, salt: number, span: number, off = 0) => Math.round(off + hash01(seed, k * 10 + salt) * span);
  const roadPaths = Array.from({length: roads}, (_, k) => {
    const y0 = at(k, 1, 900, 80);
    const y1 = at(k, 2, 900, 80);
    const y2 = at(k, 3, 900, 80);
    return `M -20 ${y0} C ${at(k, 4, 500, 200)} ${y1}, ${at(k, 5, 500, 800)} ${y2}, 1960 ${at(k, 6, 900, 80)}`;
  });
  const townDots = Array.from({length: towns}, (_, k): [number, number] => [at(k, 7, 1700, 110), at(k, 8, 900, 90)]);
  return {roads: roadPaths, towns: townDots};
};

export interface PlainMapProps {
  theme: QuizTheme;
  /** Box size, reference units. */
  width: number;
  height: number;
  radius?: number;
  /** Seed of the generated roads and towns (ignored when `roads` and `towns` are given). */
  seed?: string | number;
  /** Road paths in the 1920x1080 map space. */
  roads?: readonly string[];
  /** Town dots in the 1920x1080 map space. */
  towns?: ReadonlyArray<readonly [number, number]>;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * A plain, flat street-style map backdrop: dark ground, a faint grid, roads and unnamed town dots, two park blocks and a
 * river. Invented art, no real places, no labels. Children are positioned inside the box (reference units). Colours
 * come from the theme.
 */
export const PlainMap: React.FC<PlainMapProps> = ({theme, width, height, radius, seed = 1, roads, towns, children, style}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const {color} = theme.quiz;
  const art = roads && towns ? {roads, towns} : generateMapArt(seed);
  const grid = rgba('#FFFFFF', 0.04);
  return (
    <div
      style={{
        position: 'relative',
        width: r(width),
        height: r(height),
        borderRadius: r(radius ?? theme.quiz.radius.card),
        overflow: 'hidden',
        background: color.bgRaised,
        border: `${r(1)}px solid ${color.hairline}`,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <svg viewBox={`0 0 ${MAP_VIEW.w} ${MAP_VIEW.h}`} preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {Array.from({length: 21}, (_, i) => (
          <line key={`v${i}`} x1={i * 96} y1={0} x2={i * 96} y2={MAP_VIEW.h} stroke={grid} strokeWidth={2} />
        ))}
        {Array.from({length: 12}, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 96} x2={MAP_VIEW.w} y2={i * 96} stroke={grid} strokeWidth={2} />
        ))}
        <rect x={300} y={620} width={260} height={150} rx={26} fill={rgba(color.green, 0.14)} />
        <rect x={1350} y={180} width={300} height={170} rx={26} fill={rgba(color.green, 0.14)} />
        <path d="M -20 820 C 300 700, 600 900, 960 780 S 1600 700, 1960 800" fill="none" stroke={rgba(color.blue, 0.28)} strokeWidth={34} strokeLinecap="round" />
        {art.roads.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={rgba('#FFFFFF', 0.13)} strokeWidth={5} strokeLinecap="round" />
        ))}
        {art.towns.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={6} fill={rgba('#FFFFFF', 0.3)} />
        ))}
      </svg>
      {children}
    </div>
  );
};
