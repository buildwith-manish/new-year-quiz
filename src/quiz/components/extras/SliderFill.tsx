/**
 * SliderFill: an iOS Control Center style slider that fills to `value` (0..1) between `at` and `at + dur` seconds,
 * easing out on the kit's iOS ease. `vertical` (default) fills from the bottom, `horizontal` from the left. No text.
 */
import React from 'react';
import {glassPanel, ref} from '../../theme';
import {clamp01} from './util';
import {appear, easeIn01, timeOf} from './motion';
import type {ExtraBase} from './types';

export type SliderGlyph = 'sun' | 'volume' | 'none';

export interface SliderFillProps extends ExtraBase {
  /** Final fill, 0..1 (a scene computes it from data, e.g. correct / total). */
  value: number;
  /** Seconds to fill. */
  dur: number;
  orientation?: 'vertical' | 'horizontal';
  glyph?: SliderGlyph;
  /** Defaults: vertical 107 x 280, horizontal 373 x 93. */
  width?: number;
  height?: number;
}

const Glyph: React.FC<{kind: SliderGlyph; color: string; size: number}> = ({kind, color, size}) => {
  if (kind === 'none') return null;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {kind === 'sun' ? (
        <>
          <circle cx="32" cy="32" r="11" fill={color} />
          {Array.from({length: 8}, (_, k) => {
            const a = (k * Math.PI) / 4;
            return <line key={k} x1={32 + 18 * Math.cos(a)} y1={32 + 18 * Math.sin(a)} x2={32 + 26 * Math.cos(a)} y2={32 + 26 * Math.sin(a)} stroke={color} strokeWidth="4" strokeLinecap="round" />;
          })}
        </>
      ) : (
        <>
          <path d="M8 24 H20 L34 12 V52 L20 40 H8 Z" fill={color} />
          <path d="M42 22 Q52 32 42 42 M48 14 Q64 32 48 50" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const SliderFill: React.FC<SliderFillProps> = ({theme, frame, at, accent, value, dur, orientation = 'vertical', glyph = 'sun', width, height}) => {
  const t = timeOf(theme, frame);
  if (t < at) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const vertical = orientation === 'vertical';
  const w = width ?? (vertical ? 107 : 373);
  const h = height ?? (vertical ? 280 : 93);
  const fill = clamp01(value) * easeIn01(t, at, dur);
  const tint = accent ?? color.text.primary;
  const onFill = fill > 0.15;
  return (
    <div style={{...glassPanel(theme, radius.card), position: 'relative', width: r(w), height: r(h), overflow: 'hidden', ...appear(theme, t, at)}}>
      <div
        style={vertical
          ? {position: 'absolute', left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: tint}
          : {position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: tint}}
      />
      <div
        style={vertical
          ? {position: 'absolute', left: 0, right: 0, bottom: r(19), display: 'flex', justifyContent: 'center'}
          : {position: 'absolute', left: r(19), top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}
      >
        <Glyph kind={glyph} color={onFill ? color.onAccent : color.text.primary} size={r(Math.min(w, h) * 0.4)} />
      </div>
    </div>
  );
};
