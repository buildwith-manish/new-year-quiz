import React from 'react';
import type {CSSProperties} from 'react';
import {rgba} from '../../../kit/tokens';
import {refFrame, type QuizTheme} from '../../theme';
import {useFxClock} from '../../components/fx/clock';

/** Geometry of the frame ring the highlight rides on, reference units. A screen that draws its own frame border passes the same numbers. */
export interface FrameRing {
  inset: number;
  width: number;
  radius: number;
}

export const FRAME_RING: FrameRing = {inset: 8, width: 2, radius: 50};

export interface ShimmerConfig {
  /** Seconds after the slot starts that the highlight begins its lap. */
  startSeconds: number;
  /** Seconds one lap takes. */
  lapSeconds: number;
  /** The highlight is about this long along the border, reference units. */
  length: number;
  /** Peak opacity of the whole layer (faint). */
  peak: number;
  /** Seconds to fade in at the start and out at the end of the lap. */
  fadeSeconds: number;
}

export const SHIMMER_DEFAULTS: ShimmerConfig = {startSeconds: 0.4, lapSeconds: 4, length: 190, peak: 0.7, fadeSeconds: 1 / 3};

/** The ring style: a rounded outline cut out of a box with a mask, so only the ring shows. Fills its parent. */
export const frameRingStyle = (u: number, ring: FrameRing = FRAME_RING): CSSProperties => ({
  position: 'absolute',
  inset: ring.inset * u,
  borderRadius: ring.radius * u,
  padding: ring.width * u,
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
  pointerEvents: 'none',
  boxSizing: 'border-box',
});

/** Where the highlight centre sits on the border for lap progress p (0..1), clockwise from the top centre, relative to the frame centre. */
export const perimeterPoint = (p: number, w: number, h: number, inset: number): {dx: number; dy: number} => {
  const iw = w - 2 * inset;
  const ih = h - 2 * inset;
  const perim = 2 * (iw + ih);
  let d = (p * perim + iw / 2) % perim; // start at the top centre
  if (d < iw) return {dx: d - iw / 2, dy: -ih / 2};
  d -= iw;
  if (d < ih) return {dx: iw / 2, dy: d - ih / 2};
  d -= ih;
  if (d < iw) return {dx: iw / 2 - d, dy: ih / 2};
  d -= iw;
  return {dx: -iw / 2, dy: ih / 2 - d};
};

/** CSS conic-gradient (0deg = up, clockwise) of the highlight at lap progress p, in the given 'r,g,b' colour. */
export const shimmerGradient = (p: number, rgb: string, w: number, h: number, inset: number, length: number): string => {
  const {dx, dy} = perimeterPoint(p, w, h, inset);
  const centre = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
  const dist = Math.max(60, Math.hypot(dx, dy));
  // half the arc length seen from the frame centre; keeps the highlight about `length` long on every side
  const half = Math.min(40, (Math.atan2(length / 2, dist) * 180) / Math.PI);
  // rotate so the peak (at 180deg inside the gradient) lands on `centre`; the stops then never wrap past 0 or 360
  const from = (centre + 180) % 360;
  const clear = `rgba(${rgb},0)`;
  return `conic-gradient(from ${from.toFixed(2)}deg at 50% 50%, ${clear} 0deg, ${clear} ${(180 - half).toFixed(2)}deg, rgba(${rgb},0.95) 180deg, ${clear} ${(180 + half).toFixed(2)}deg, ${clear} 360deg)`;
};

export interface FrameShimmerProps {
  theme: QuizTheme;
  /** Frame of the slot: local frame 0 = the slot's first frame (place it inside the scene). */
  frame?: number;
  /** Hex colour of the highlight. Default: the theme's gold. */
  color?: string;
  ring?: FrameRing;
  config?: Partial<ShimmerConfig>;
}

const rgbOf = (hex: string): string => {
  // rgba() gives 'rgba(r,g,b,a)'; take r,g,b
  const m = rgba(hex, 1).match(/rgba\((\d+),(\d+),(\d+)/);
  return m ? `${m[1]},${m[2]},${m[3]}` : '255,255,255';
};

/** One faint highlight that travels once around the frame border during the slot. */
export const FrameShimmer: React.FC<FrameShimmerProps> = ({theme, frame, color, ring = FRAME_RING, config}) => {
  const c = {...SHIMMER_DEFAULTS, ...config};
  const {seconds, u} = useFxClock(theme, frame);
  const p = (seconds - c.startSeconds) / c.lapSeconds;
  if (p < 0 || p > 1) return null;
  const rf = refFrame(theme.canvas);
  const f = c.fadeSeconds / c.lapSeconds;
  const env = Math.min(1, p / f, (1 - p) / f);
  return <div style={{...frameRingStyle(u, ring), background: shimmerGradient(p, rgbOf(color ?? theme.quiz.color.gold), rf.w, rf.h, ring.inset, c.length), opacity: c.peak * env}} />;
};
