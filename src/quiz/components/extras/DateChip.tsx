import React from 'react';
import {glassPanel, ref, textStyle} from '../../theme';
import {extraWindow, timeOf} from './motion';
import type {ExtraBase} from './types';

export interface DateChipProps extends ExtraBase {
  /** The date text exactly as it should read, e.g. cut from the answer text. */
  text: string;
  dur?: number;
  /** Centre-x and top. */
  x: number;
  top: number;
}

/** Small date pill with a calendar glyph. Draws nothing outside [at, at + dur). */
export const DateChip: React.FC<DateChipProps> = ({theme, frame, at, accent, text, dur, x, top}) => {
  const w = extraWindow(timeOf(theme, frame), at, dur);
  if (!w.visible) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const tint = accent ?? color.text.primary;
  return (
    <div style={{position: 'absolute', left: r(x), top: r(top), transform: 'translateX(-50%)'}}>
      <div
        style={{
          ...glassPanel(theme, radius.pill, {accent: tint, depth: 0.4}),
          display: 'flex',
          alignItems: 'center',
          gap: r(12),
          height: r(59),
          padding: `0 ${r(24)}px 0 ${r(17)}px`,
          opacity: Math.min(1, w.p),
          transform: `scale(${0.85 + 0.15 * Math.min(1.05, w.pop)})`,
          whiteSpace: 'nowrap',
        }}
      >
        <svg width={r(29)} height={r(29)} viewBox="0 0 44 44" fill="none">
          <rect x="4" y="8" width="36" height="32" rx="8" stroke={tint} strokeWidth="3" />
          <path d="M4 18h36" stroke={tint} strokeWidth="3" />
          <path d="M14 3v8M30 3v8" stroke={tint} strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span style={textStyle(theme, 'body', {scale: 0.9})}>{text}</span>
      </div>
    </div>
  );
};
