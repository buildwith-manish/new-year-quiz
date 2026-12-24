import React from 'react';
import type {QuizTheme} from '../../theme';
import {refScale} from '../../theme';

/**
 * The real voice level of one clip: RMS (0..1) sampled `rate` times a second from its first sample.
 * The format loads it from its own voice analysis; this layer never reads files.
 */
export interface VoiceLevels {
  rate: number;
  values: readonly number[];
}

/** Level at `seconds` since the clip started, linearly interpolated. 0 before the start, after the end, or without data. */
export const voiceLevelAt = (levels: VoiceLevels | undefined, seconds: number): number => {
  if (!levels || levels.values.length === 0 || levels.rate <= 0) return 0;
  const x = seconds * levels.rate;
  if (x < 0 || x > levels.values.length - 1) return 0;
  const i = Math.floor(x);
  const a = levels.values[i];
  const b = levels.values[Math.min(levels.values.length - 1, i + 1)];
  return a + (b - a) * (x - i);
};

/** Seconds between neighbouring bars. */
const LAG = 1.6 / 30;
const REST = 0.1;

export interface VoiceBarsProps {
  theme: QuizTheme;
  levels?: VoiceLevels;
  /** Seconds since the clip started (negative or past the end: the bars rest). */
  seconds: number;
  /** Hex or CSS colour. */
  color: string;
  /** Box, reference units. */
  width: number;
  height: number;
  bars?: number;
  /** Default 0.7. */
  alpha?: number;
}

/** A row of rounded bars; bar i shows the level a little earlier, so the row ripples from the middle outward. */
export const VoiceBars: React.FC<VoiceBarsProps> = ({theme, levels, seconds, color, width, height, bars = 5, alpha = 0.7}) => {
  const u = refScale(theme.canvas);
  const gap = width / (bars * 2);
  const w = (width - gap * (bars - 1)) / bars;
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: gap * u, width: width * u, height: height * u}}>
      {Array.from({length: bars}, (_, i) => {
        const dist = Math.abs(i - (bars - 1) / 2);
        const level = voiceLevelAt(levels, seconds - dist * LAG);
        const h = height * Math.min(1, REST + (1 - REST) * Math.pow(level, 0.8));
        return <div key={i} style={{width: w * u, height: h * u, borderRadius: w * u, background: color, opacity: alpha}} />;
      })}
    </div>
  );
};

export interface VoicePulseProps {
  theme: QuizTheme;
  levels?: VoiceLevels;
  seconds: number;
  accent: string;
  /** Diameter, reference units. */
  size: number;
}

/** A ring that breathes with the voice, with VoiceBars inside. */
export const VoicePulse: React.FC<VoicePulseProps> = ({theme, levels, seconds, accent, size}) => {
  const u = refScale(theme.canvas);
  const level = voiceLevelAt(levels, seconds);
  const d = size * u;
  const stroke = d * 0.028;
  const r = (d - stroke * 5.5) / 2;
  const c = d / 2;
  return (
    <div style={{position: 'relative', width: d, height: d, transform: `scale(${1 + 0.06 * level})`}}>
      <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <circle cx={c} cy={c} r={r} fill="none" stroke={theme.quiz.color.fillStrong} strokeWidth={stroke} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={accent} strokeOpacity={0.07 + 0.2 * level} strokeWidth={stroke * 4.5} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={accent} strokeOpacity={0.4 + 0.6 * level} strokeWidth={stroke} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: d, height: d, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <VoiceBars theme={theme} levels={levels} seconds={seconds} color={accent} width={size * 0.46} height={size * 0.34} />
      </div>
    </div>
  );
};
