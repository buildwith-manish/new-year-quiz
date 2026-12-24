import React from 'react';
import {glassPanel, ref, textStyle} from '../../theme';
import {staggerDelay} from '../../../kit/motion';
import {EXTRA_MOTION, extraWindow, pop, timeOf} from './motion';
import type {ExtraBase} from './types';

export interface TimelineNode {
  /** Date text as it should read. */
  date?: string;
  /** Optional caption under the date. */
  label?: string;
  /** `leak` draws the leak glyph instead of a dot. */
  icon?: 'dot' | 'leak';
  /** Colour of a `leak` glyph. Default: the theme's orange. */
  color?: string;
}

export interface TimelineViewProps extends ExtraBase {
  nodes: TimelineNode[];
  dur?: number;
  /** Top-left corner. */
  left: number;
  top: number;
  width?: number;
  /** Seconds between nodes entering. Default: the theme's base stagger. */
  stagger?: number;
}

/** Generic leak glyph (a drop with a crack and two falling drops); original art. */
export const LeakIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <path d="M32 6C32 6 14 26 14 38a18 18 0 0 0 36 0C50 26 32 6 32 6Z" stroke={color} strokeWidth="4" strokeLinejoin="round" />
    <path d="M30 26l-6 10 8 4-5 10" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="54" cy="46" r="3.5" fill={color} />
    <circle cx="58" cy="56" r="2.5" fill={color} />
  </svg>
);

/** Shared renderer: a line that draws left to right with nodes springing in along it. */
export const TimelineView: React.FC<TimelineViewProps> = ({theme, frame, at, accent, nodes, dur, left, top, width = 780, stagger}) => {
  const t = timeOf(theme, frame);
  const w = extraWindow(t, at, dur);
  if (!w.visible) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const tint = accent ?? color.text.primary;
  const gap = stagger ?? theme.motion.stagger.base;
  const n = nodes.length;
  const pad = 100; // keeps the first and last node's text inside the card
  const line = Math.min(1, w.s / EXTRA_MOTION.lineSeconds);
  const xs = nodes.map((_, i) => (n === 1 ? width / 2 : pad + (i * (width - 2 * pad)) / (n - 1)));
  return (
    <div style={{position: 'absolute', left: r(left), top: r(top), opacity: Math.min(1, w.p), transform: `translateY(${(1 - w.p) * r(19)}px)`}}>
      <div style={{...glassPanel(theme, radius.card), position: 'relative', width: r(width), height: r(220)}}>
        <div style={{position: 'absolute', left: r(pad), top: r(80), width: r(width - 2 * pad) * line, height: r(4), borderRadius: r(2), background: color.fillStrong}} />
        {nodes.map((node, i) => {
          const p = Math.min(1.08, pop(t, at + 0.2 + staggerDelay(i, gap)));
          const leak = node.icon === 'leak';
          return (
            <div key={i} style={{position: 'absolute', left: r(xs[i]), top: 0, width: 0, opacity: Math.min(1, p), transform: `scale(${0.5 + 0.5 * p})`, transformOrigin: `50% ${r(82)}px`}}>
              <div style={{position: 'absolute', top: r(leak ? 52 : 70), transform: 'translateX(-50%)'}}>
                {leak ? (
                  <LeakIcon size={r(60)} color={node.color ?? color.orange} />
                ) : (
                  <div style={{width: r(24), height: r(24), borderRadius: '50%', background: tint, boxShadow: `0 0 0 ${r(5)}px ${tint}33`}} />
                )}
              </div>
              <div style={{position: 'absolute', top: r(127), transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap'}}>
                {node.date && <div style={textStyle(theme, 'body', {scale: 0.9})}>{node.date}</div>}
                {node.label && <div style={{...textStyle(theme, 'caption', {color: color.text.secondary}), marginTop: r(4)}}>{node.label}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface TimelineCardProps extends Omit<TimelineViewProps, 'nodes'> {
  /** Up to three dated nodes, in order (extra nodes are ignored). */
  nodes: TimelineNode[];
}

/** Timeline of up to three dated nodes. Draws nothing outside [at, at + dur). */
export const TimelineCard: React.FC<TimelineCardProps> = ({nodes, ...rest}) => (
  <TimelineView nodes={nodes.slice(0, 3).map((x) => ({...x, icon: 'dot' as const}))} {...rest} />
);
