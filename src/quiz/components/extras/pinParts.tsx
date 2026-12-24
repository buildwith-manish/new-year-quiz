import React from 'react';
import {ref, textStyle, type QuizTheme} from '../../theme';
import {rgba} from '../../../kit/tokens';
import {clamp01} from './util';
import {pop, snap} from './motion';

/** Seconds of the knock-off: wiggle, then fall; gravity in reference units per second squared; spin in degrees per second. */
export const FALL = {wiggle: 0.2, gravity: 3600, spin: 180, fadeSeconds: 0.6} as const;
/** The ripple starts this long after the drop starts and lasts `rippleSeconds`. */
const RIPPLE_DELAY = 0.27;
const RIPPLE_SECONDS = 0.6;

export interface DroppedPinProps {
  theme: QuizTheme;
  /** Seconds on the canvas clock. */
  t: number;
  /** Second the pin starts dropping. */
  at: number;
  color?: string;
  /** Pin size factor. */
  scale?: number;
  /** Second the pin is knocked off: wiggle for 0.2 s, then it falls away with gravity and spin. */
  fallAt?: number;
}

/**
 * A pin whose TIP is at the parent's (0,0). Drops from above with a bouncy spring starting at `at`, ripple from
 * `at + 0.27`. Place it inside an absolutely positioned zero-size box.
 */
export const DroppedPin: React.FC<DroppedPinProps> = ({theme, t, at, color, scale = 1, fallAt}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const tint = color ?? theme.quiz.color.orange;
  const drop = t < at ? 0 : pop(t, at);
  const rip = clamp01((t - (at + RIPPLE_DELAY)) / RIPPLE_SECONDS);
  let y = (1 - drop) * r(113);
  let rot = 0;
  let opacity = clamp01(drop * 6);
  let ripple = rip > 0 && rip < 1 ? 0.8 * (1 - rip) : 0;
  if (fallAt !== undefined && t >= fallAt) {
    const s = t - fallAt;
    const w = Math.min(s, FALL.wiggle);
    const f = Math.max(0, s - FALL.wiggle);
    rot = Math.sin((w / FALL.wiggle) * 6 * 2.2) * 10 * (w / FALL.wiggle) + f * FALL.spin;
    y += -r(4) * (w / FALL.wiggle) + 0.5 * FALL.gravity * f * f * r(1);
    opacity *= clamp01(1 - f / FALL.fadeSeconds);
    ripple = 0;
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0}}>
      <div
        style={{
          position: 'absolute',
          left: r(-47 * scale),
          top: r(-15 * scale),
          width: r(93 * scale),
          height: r(29 * scale),
          borderRadius: '50%',
          border: `${r(3)}px solid ${tint}`,
          boxSizing: 'border-box',
          opacity: ripple,
          transform: `scale(${0.25 + 1.2 * rip})`,
        }}
      />
      <svg
        viewBox="0 0 64 88"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: r(43 * scale),
          height: r(59 * scale),
          overflow: 'visible',
          opacity,
          transformOrigin: '50% 100%',
          transform: `translate(-50%, -100%) translateY(${y}px) rotate(${rot}deg)`,
        }}
      >
        <path d="M32 86 C32 86 4 52 4 30 A28 28 0 1 1 60 30 C60 52 32 86 32 86 Z" fill={tint} stroke={rgba(theme.quiz.color.black, 0.35)} strokeWidth="2" />
        <circle cx="32" cy="30" r="11" fill={theme.quiz.color.bgRaised} />
      </svg>
    </div>
  );
};

export interface PinLabelProps {
  theme: QuizTheme;
  t: number;
  text: string;
  /** Second the label slides in from the left. */
  at: number;
  /** Second the label starts fading out (0.13 s fade). */
  outAt?: number;
  color?: string;
  greyed?: boolean;
}

/** Pill label that slides in from the left at `at` and can fade out by `outAt`. Text comes from the caller. */
export const PinLabel: React.FC<PinLabelProps> = ({theme, t, text, at, outAt, color, greyed}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const {color: c} = theme.quiz;
  const tint = color ?? c.orange;
  const p = t < at ? 0 : snap(t, at);
  const out = outAt === undefined ? 1 : clamp01(1 - (t - outAt) / 0.13);
  return (
    <div
      style={{
        ...textStyle(theme, 'body', {scale: 0.85}),
        opacity: p * out * (greyed ? 0.45 : 1),
        transform: `translateX(${(1 - p) * r(-40)}px)`,
        padding: `${r(8)}px ${r(17)}px`,
        borderRadius: r(15),
        background: rgba(c.black, 0.78),
        border: `${r(1.5)}px solid ${greyed ? c.hairline : tint}`,
        whiteSpace: 'nowrap',
        filter: greyed ? 'saturate(0.2)' : undefined,
      }}
    >
      {text}
    </div>
  );
};
