import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {staggerDelay} from '../../../kit/motion';
import {clamp01} from './util';
import {snap, timeOf} from './motion';
import type {ExtraBase} from './types';

/** Generic device silhouettes (plain shapes, no logos, no brand marks): upright tower, slim box, compact box, desktop. */
export type DeviceKind = 'tower' | 'slab' | 'compact' | 'desktop';

export interface DeviceItem {
  kind: DeviceKind;
  /** Label under the icon (the scene supplies it). */
  label: string;
  /** Fades to grey at `greyAt`. */
  greyed?: boolean;
}

export interface DeviceIconsProps extends Omit<ExtraBase, 'accent'> {
  devices: DeviceItem[];
  /** Second the greyed devices start going grey (0.27 s fade). Omit to keep all in colour. */
  greyAt?: number;
  /** Seconds between cards entering. Default: the theme's tight stagger. */
  stagger?: number;
  cardW?: number;
  cardH?: number;
  gap?: number;
}

/** Simple generic device silhouettes in a 200x200 box, coloured only from the theme. */
export const DeviceGlyph: React.FC<{theme: QuizTheme; kind: DeviceKind; size?: number}> = ({theme, kind, size = 147}) => {
  const {color} = theme.quiz;
  const ink = color.text.primary;
  const mid = color.text.secondary;
  const dark = color.bgRaised;
  const line = color.hairline;
  return (
    <svg viewBox="0 0 200 200" style={{width: ref(theme.canvas, size), height: ref(theme.canvas, size), display: 'block'}}>
      {kind === 'tower' && (
        <g>
          <path d="M100 26 C74 26 52 48 50 100 C52 152 74 174 100 174 Z" fill={ink} />
          <path d="M100 26 C126 26 148 48 150 100 C148 152 126 174 100 174 Z" fill={ink} />
          <rect x={82} y={20} width={36} height={160} rx={16} fill={dark} />
          <rect x={68} y={178} width={64} height={8} rx={4} fill={mid} />
        </g>
      )}
      {kind === 'slab' && (
        <g>
          <rect x={62} y={22} width={76} height={156} rx={8} fill={dark} stroke={mid} strokeWidth={2} />
          <ellipse cx={100} cy={36} rx={28} ry={7} fill={color.black} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={74} x2={126} y1={118 + i * 9} y2={118 + i * 9} stroke={line} strokeWidth={2} />
          ))}
          <rect x={72} y={180} width={56} height={7} rx={3} fill={mid} />
        </g>
      )}
      {kind === 'compact' && (
        <g>
          <rect x={54} y={52} width={92} height={118} rx={10} fill={ink} />
          <circle cx={100} cy={92} r={27} fill={dark} />
          <circle cx={100} cy={92} r={19} fill="none" stroke={mid} strokeWidth={2} />
          <circle cx={100} cy={92} r={10} fill="none" stroke={mid} strokeWidth={2} />
          <rect x={72} y={140} width={56} height={5} rx={2.5} fill={mid} />
        </g>
      )}
      {kind === 'desktop' && (
        <g>
          <rect x={12} y={34} width={128} height={86} rx={8} fill={dark} stroke={ink} strokeWidth={4} />
          <rect x={22} y={44} width={108} height={66} rx={3} fill={line} />
          <rect x={68} y={120} width={16} height={24} fill={ink} />
          <rect x={48} y={144} width={56} height={8} rx={4} fill={ink} />
          <rect x={150} y={48} width={38} height={124} rx={6} fill={dark} stroke={ink} strokeWidth={3} />
          <rect x={158} y={60} width={22} height={50} rx={3} fill={line} />
          <circle cx={169} cy={140} r={4} fill={ink} />
        </g>
      )}
    </svg>
  );
};

/** A row of device cards that stagger in; devices flagged `greyed` fade to grey at `greyAt`. */
export const DeviceIcons: React.FC<DeviceIconsProps> = ({theme, frame, at, devices, greyAt, stagger, cardW = 240, cardH = 253, gap = 21}) => {
  const t = timeOf(theme, frame);
  const r = (n: number) => ref(theme.canvas, n);
  const step = stagger ?? theme.motion.stagger.tight;
  return (
    <div style={{display: 'flex', gap: r(gap)}}>
      {devices.map((d, i) => {
        const enter = snap(t, at + staggerDelay(i, step));
        const g = d.greyed && greyAt !== undefined ? clamp01((t - greyAt) / 0.27) : 0;
        return (
          <div
            key={i}
            style={{
              ...glassPanel(theme, theme.quiz.radius.card),
              width: r(cardW),
              height: r(cardH),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: r(16),
              opacity: enter * (1 - 0.65 * g),
              filter: g > 0 ? `grayscale(${g})` : undefined,
              transform: `translateY(${(1 - enter) * r(20)}px) scale(${0.94 + 0.06 * enter - 0.03 * g})`,
            }}
          >
            <DeviceGlyph theme={theme} kind={d.kind} size={cardW * 0.6} />
            <div style={{...textStyle(theme, 'body', {scale: 0.9}), textAlign: 'center'}}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};
