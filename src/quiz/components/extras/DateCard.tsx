import React from 'react';
import {glassPanel, ref, textStyle} from '../../theme';
import {parseDate} from './dateText';
import {extraWindow, timeOf} from './motion';
import type {ExtraBase} from './types';

export interface DateCardProps extends ExtraBase {
  /** One date string, e.g. cut from the answer text with `dateFromText`: "Month D, YYYY", "Month YYYY" or "YYYY". */
  date: string;
  /** Seconds on screen including the spring-out. */
  dur?: number;
  /** Top-left corner. */
  left: number;
  top: number;
  width?: number;
}

/** Calendar page: month band, large day, year. A bare year shows only the year. Draws nothing outside [at, at + dur). */
export const DateCard: React.FC<DateCardProps> = ({theme, frame, at, accent, date, dur, left, top, width = 240}) => {
  const w = extraWindow(timeOf(theme, frame), at, dur);
  if (!w.visible) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const tint = accent ?? color.text.primary;
  const {month, day, year} = parseDate(date);
  const bandH = month ? 61 : 0;
  const height = month ? width * 1.1 : width * 0.62;
  return (
    <div
      style={{
        ...glassPanel(theme, radius.card, {accent: tint}),
        position: 'absolute',
        left: r(left),
        top: r(top),
        width: r(width),
        height: r(height),
        overflow: 'hidden',
        opacity: Math.min(1, w.p),
        transform: `translateY(${(1 - w.p) * r(21)}px) scale(${0.82 + 0.18 * Math.min(1.04, w.pop)})`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {month && (
        <div style={{...textStyle(theme, 'label', {color: color.onAccent}), height: r(bandH), flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: tint}}>
          {month}
        </div>
      )}
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        {day ? (
          <>
            <div style={{...textStyle(theme, 'number'), fontSize: r(width * 0.42)}}>{day}</div>
            <div style={textStyle(theme, 'body', {color: color.text.secondary, scale: 0.8})}>{year}</div>
          </>
        ) : (
          <div style={{...textStyle(theme, 'number'), fontSize: r(width * (month ? 0.27 : 0.36))}}>{year}</div>
        )}
      </div>
    </div>
  );
};
