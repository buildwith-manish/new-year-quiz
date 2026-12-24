/**
 * CounterTick: a number that steps from `from` to `to` over `dur` seconds, one step per equal slice, with a small pop on
 * every change and a row of dots below. The numbers come from props; nothing is written here.
 */
import React from 'react';
import {ref, glassPanel, textStyle} from '../../theme';
import {clamp01} from './util';
import {appear, timeOf} from './motion';
import type {ExtraBase} from './types';

/** The value shown at `t` seconds: `from` before the first slice, `to` from the last slice on. Counts down when `to < from`. */
export const counterValue = (t: number, at: number, dur: number, from: number, to: number): number => {
  const steps = Math.abs(to - from) + 1;
  const dir = to >= from ? 1 : -1;
  const p = dur > 0 ? clamp01((t - at) / dur) : 1;
  return from + dir * Math.min(steps - 1, Math.floor(p * steps));
};

export interface CounterTickProps extends ExtraBase {
  from: number;
  to: number;
  /** Seconds for the whole count. */
  dur: number;
  /** Tile side. */
  size?: number;
  /** Seconds each pop lasts. */
  popSeconds?: number;
}

export const CounterTick: React.FC<CounterTickProps> = ({theme, frame, at, accent, from, to, dur, size = 200, popSeconds = 0.27}) => {
  const t = timeOf(theme, frame);
  if (t < at) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const tint = accent ?? color.text.primary;
  const steps = Math.abs(to - from) + 1;
  const dir = to >= from ? 1 : -1;
  const value = counterValue(t, at, dur, from, to);
  const sliceStart = at + (Math.abs(value - from) * dur) / steps;
  const pop = 1 - clamp01((t - sliceStart) / popSeconds);
  const reached = (k: number) => (dir === 1 ? from + k <= value : from - k >= value);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(16), ...appear(theme, t, at)}}>
      <div
        style={{
          ...glassPanel(theme, radius.card),
          width: r(size),
          height: r(size),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${1 + 0.1 * pop})`,
        }}
      >
        <span style={{...textStyle(theme, 'number', {color: tint}), fontSize: r(size * 0.6)}}>{value}</span>
      </div>
      <div style={{display: 'flex', gap: r(8)}}>
        {Array.from({length: steps}, (_, k) => (
          <span key={k} style={{width: r(11), height: r(11), borderRadius: '50%', background: reached(k) ? tint : color.fillStrong}} />
        ))}
      </div>
    </div>
  );
};

