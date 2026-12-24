/**
 * Waveform: silent animated bars. Heights are a pure function of the time (two sines per bar, phases from a hash of
 * `seed`). Draws nothing before `at`; fades in with the kit enter. No audio.
 */
import React from 'react';
import {ref} from '../../theme';
import {snap, timeOf} from './motion';
import {hash01} from './util';
import type {ExtraBase} from './types';

export interface WaveformProps extends ExtraBase {
  width?: number;
  height?: number;
  bars?: number;
  seed?: string | number;
  /** Seconds for one wave cycle. */
  period?: number;
  /** Seconds after `at` when the bars stop moving and settle (omit to keep moving). */
  freezeAfter?: number;
}

export const Waveform: React.FC<WaveformProps> = ({theme, frame, at, accent, width = 427, height = 133, bars = 32, seed = 1, period = 1.6, freezeAfter}) => {
  const t = timeOf(theme, frame);
  if (t < at) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const grow = snap(t, at);
  const local = freezeAfter === undefined ? t - at : Math.min(t - at, freezeAfter);
  const phase = local / period;
  const tint = accent ?? theme.quiz.color.text.primary;
  return (
    <div style={{width: r(width), height: r(height), display: 'flex', alignItems: 'center', gap: r(width / bars / 2.5), opacity: Math.min(1, grow)}}>
      {Array.from({length: bars}, (_, k) => {
        const a = 0.5 + 0.5 * Math.sin(2 * Math.PI * (phase + hash01(seed, k)));
        const b = 0.5 + 0.5 * Math.sin(2 * Math.PI * (phase * 1.7 - hash01(seed, k + 100)));
        const h = (0.15 + 0.85 * (0.6 * a + 0.4 * b)) * grow;
        return <span key={k} style={{flex: 1, height: `${h * 100}%`, borderRadius: r(4), background: tint, opacity: 0.9}} />;
      })}
    </div>
  );
};
