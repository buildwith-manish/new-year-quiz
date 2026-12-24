import React from 'react';
import type {QuizTheme} from '../../theme';
import {clamp01, useFxClock} from './clock';

export interface LowPowerTintProps {
  theme: QuizTheme;
  /** Seconds the tint starts fading in. */
  at: number;
  /** Seconds the tint stays up (fade in and out of 0.2 s each inside this). */
  dur: number;
  /** Slow breathe: seconds per cycle, peak on `at` and every cycle after. Off when undefined. A smooth cosine, never a step. */
  breatheSeconds?: number;
  /** How far the tint dips at the bottom of a breath, 0..1 of its peak (0.5 = down to half). Default 0.5. */
  breatheDepth?: number;
  /** Hex colour. Default: the theme's gold (the low-power yellow). */
  color?: string;
  frame?: number;
}

const FADE = 0.2;
const PEAK = 0.16;

/** Tint opacity at `t` seconds after `at`. 0 outside [0, dur]. Pure. */
export const lowPowerOpacity = (t: number, dur: number, breatheSeconds?: number, breatheDepth = 0.5): number => {
  if (t < 0 || t > dur) return 0;
  const breathe = breatheSeconds && breatheSeconds > 0 ? 1 - breatheDepth * 0.5 * (1 - Math.cos((2 * Math.PI * t) / breatheSeconds)) : 1;
  return PEAK * clamp01(t / FADE) * clamp01((dur - t) / FADE) * breathe;
};

/** Low Power Mode style tint over the whole parent. */
export const LowPowerTint: React.FC<LowPowerTintProps> = ({theme, at, dur, breatheSeconds, breatheDepth, color, frame}) => {
  const {seconds} = useFxClock(theme, frame);
  const t = seconds - at;
  if (t < 0 || t > dur) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: color ?? theme.quiz.color.gold,
        opacity: lowPowerOpacity(t, dur, breatheSeconds, breatheDepth),
        mixBlendMode: 'screen',
      }}
    />
  );
};
