import React from 'react';
import type {QuizTheme} from '../../theme';
import {seeded} from './seeded';
import {useFxClock} from './clock';

/** Photosensitivity: a shake never changes direction faster than this many times per second. */
export const SHAKE_MAX_HZ = 3;
/** Default shake rate. */
export const SHAKE_HZ = 2.5;

export interface ShakeProps {
  theme: QuizTheme;
  /** Seconds the shake starts. */
  at: number;
  /** Shake length in seconds. Outside [at, at + dur) the child is not moved. */
  dur: number;
  /** Peak offset, 1280x720 reference units. */
  amp?: number;
  /** Changes the phase of the pattern. */
  seed?: number;
  /** Oscillation rate in Hz, clamped to SHAKE_MAX_HZ. */
  hz?: number;
  frame?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/** Offset in reference units and rotation in degrees at `t` seconds into the shake. Pure. */
export const shakeAt = (t: number, dur: number, amp: number, seed: number, hz: number): {dx: number; dy: number; rot: number} => {
  if (t < 0 || t >= dur || dur <= 0) return {dx: 0, dy: 0, rot: 0};
  const w = 2 * Math.PI * Math.min(hz, SHAKE_MAX_HZ); // radians per second, smooth in t
  const env = Math.min(1, t / (2 / 30)) * (1 - t / dur); // quick ramp in (about 2 ticks), linear fade out
  const ph = (k: number) => seeded(seed * 101 + k) * 2 * Math.PI;
  return {
    dx: Math.sin(w * t + ph(0)) * amp * env,
    dy: Math.sin(w * t + ph(1)) * amp * 0.6 * env,
    rot: Math.sin(w * t + ph(2)) * 0.4 * env,
  };
};

export const Shake: React.FC<ShakeProps> = ({theme, at, dur, amp = 4, seed = 1, hz = SHAKE_HZ, frame, children, style}) => {
  const {seconds, u} = useFxClock(theme, frame);
  const t = seconds - at;
  let transform: string | undefined;
  if (t >= 0 && t < dur) {
    const s = shakeAt(t, dur, amp, seed, hz);
    transform = `translate(${s.dx * u}px, ${s.dy * u}px) rotate(${s.rot}deg)`;
  }
  return <div style={{transform, ...style}}>{children}</div>;
};
