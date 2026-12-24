import React from 'react';
import {rgba} from '../../../kit/tokens';
import type {QuizTheme} from '../../theme';
import {clamp01, useFxClock} from './clock';

/** Photosensitivity: peak opacities of the two layers at full. Do not raise them. */
export const EDGE_GLOW_SHADOW_ALPHA = 0.25;
export const EDGE_GLOW_TINT_ALPHA = 0.12;

export interface EdgeGlowProps {
  theme: QuizTheme;
  /** Seconds the glow starts building. */
  at: number;
  /** Seconds to build from 0 to full. It stays at full after. */
  dur: number;
  /** Hex colour. Default: the theme's alert red. */
  color?: string;
  frame?: number;
}

/** 0..1 build of the glow at `seconds` (ease-in power 1.6). 0 before `at`. */
export const edgeGlowAmount = (seconds: number, at: number, dur: number): number => {
  if (seconds < at) return 0;
  const p = dur > 0 ? clamp01((seconds - at) / dur) : 1;
  return Math.pow(p, 1.6);
};

/** Glow around the screen edge. Fills its parent. */
export const EdgeGlow: React.FC<EdgeGlowProps> = ({theme, at, dur, color, frame}) => {
  const {seconds, u} = useFxClock(theme, frame);
  if (seconds < at) return null;
  const i = edgeGlowAmount(seconds, at, dur);
  const c = color ?? theme.quiz.color.red;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        boxShadow: `inset 0 0 ${(53 + 147 * i) * u}px ${(7 + 33 * i) * u}px ${rgba(c, EDGE_GLOW_SHADOW_ALPHA * i)}`,
        background: `radial-gradient(120% 120% at 50% 50%, transparent 55%, ${rgba(c, EDGE_GLOW_TINT_ALPHA * i)} 100%)`,
      }}
    />
  );
};
