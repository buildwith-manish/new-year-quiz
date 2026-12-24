import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {mixHex, type QuizTheme} from '../../theme';
import {clamp01, useFxClock} from './clock';
import {seededOf} from './seeded';

/** Where the waveform sits, 1280x720 reference units. It comes from the screen's layout, never from here. */
export interface GlowArea {
  /** Horizontal centre. */
  cx: number;
  top: number;
  /** Height of the box the tallest bar fills. */
  height: number;
}

export interface GlowBarSpec {
  w: number;
  gap: number;
  minH: number;
}

export const GLOW_BARS: GlowBarSpec = {w: 16, gap: 14, minH: 14};
/** Level while dimmed (sealed slide, reveal). */
export const DIM_LEVEL = 0.4;
/** Seconds between new bar targets. */
const BAR_PERIOD = 7 / 30;
const DIM_SECONDS = 8 / 30;
const OFF_SECONDS = 10 / 30;
const BAR_BOUNCE = 0.15;

export interface ListeningGlowProps {
  theme: QuizTheme;
  /** Seeds the bar count and phases: the same seed renders identically every time. */
  seed: number;
  /** The level's one accent colour. Lighter and darker tints of it are the only other colours. */
  accent: string;
  area: GlowArea;
  /** Seconds the glow wakes. */
  wakeAt: number;
  /** Seconds it dims to DIM_LEVEL. */
  dimAt: number;
  /** Seconds it is fully off. */
  offAt: number;
  bars?: GlowBarSpec;
  frame?: number;
}

/** 5..7 bars, seeded. */
export const glowBarCount = (seed: number): number => 5 + Math.floor(seededOf(seed, 1) * 3);

/** Overall opacity of the glow at `seconds` (wake x dim x off), 0..1. */
export const glowLevel = (seconds: number, wakeAt: number, dimAt: number, offAt: number): number => {
  if (seconds < wakeAt) return 0;
  const wake = clamp01(iosSpring(seconds - wakeAt, SPRING.SMOOTH));
  const dim = 1 - (1 - DIM_LEVEL) * clamp01((seconds - dimAt) / DIM_SECONDS);
  const off = 1 - clamp01((seconds - (offAt - OFF_SECONDS)) / OFF_SECONDS);
  return wake * dim * off;
};

/** Height of bar `i` as a 0..1 fraction of the full height range at `seconds`. Pure. */
export const glowBarValue = (seed: number, i: number, seconds: number, wakeAt: number, dimmed: boolean): number => {
  const local = Math.max(0, seconds - wakeAt);
  const phase = seededOf(seed, 2, i) * BAR_PERIOD;
  const step = Math.floor((local + phase) / BAR_PERIOD);
  const startAt = step * BAR_PERIOD - phase;
  const prev = seededOf(seed, 3, i, step - 1);
  const next = seededOf(seed, 3, i, step);
  const p = iosSpring(local - startAt, SPRING.SNAPPY, {bounce: BAR_BOUNCE});
  return Math.max(0, prev + (next - prev) * p) * (dimmed ? 0.55 : 1);
};

/** A live-looking waveform of 5 to 7 springy bars in the level accent: the one on-screen sign of the listening state. */
export const ListeningGlow: React.FC<ListeningGlowProps> = ({theme, seed, accent, area, wakeAt, dimAt, offAt, bars = GLOW_BARS, frame}) => {
  const {seconds, u} = useFxClock(theme, frame);
  const level = glowLevel(seconds, wakeAt, dimAt, offAt);
  if (level <= 0) return null;
  const tints = [accent, mixHex(accent, '#FFFFFF', 0.35), mixHex(accent, '#000000', 0.3)];
  const n = glowBarCount(seed);
  const width = n * bars.w + (n - 1) * bars.gap;
  const dimmed = seconds >= dimAt;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: level, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: (area.cx - width / 2) * u,
          top: area.top * u,
          width: width * u,
          height: area.height * u,
          display: 'flex',
          alignItems: 'center',
          gap: bars.gap * u,
        }}
      >
        {Array.from({length: n}, (_, i) => {
          const v = Math.min(1, glowBarValue(seed, i, seconds, wakeAt, dimmed));
          const grow = Math.min(1, iosSpring(seconds - (wakeAt + (i * 2) / 30), SPRING.SNAPPY));
          const h = (bars.minH + (area.height - bars.minH) * v) * grow;
          return <div key={i} style={{width: bars.w * u, height: h * u, borderRadius: bars.w * u, background: tints[i % 3]}} />;
        })}
      </div>
    </div>
  );
};
