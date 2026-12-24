import React from 'react';
import type {QuizTheme} from '../../theme';
import {useFxClock} from './clock';
import {makeRandom} from './seeded';

export interface BackdropBlob {
  /** Centre, % of the frame. */
  x: number;
  y: number;
  /** Width, % of the frame (height is 1.6x). */
  size: number;
  /** Opacity of the accent at the centre, 0..1. Keep it faint. */
  alpha: number;
}

export interface BackdropBlobsSpec {
  /** Peak drift, reference units. */
  driftPx: number;
  /** Seconds per drift loop, cycled over the blobs. */
  loopSeconds: readonly number[];
  items: readonly BackdropBlob[];
}

/** Default: two very soft blobs, one behind the top-left HUD, one behind the centre tile. */
export const DEFAULT_BLOBS: BackdropBlobsSpec = {
  driftPx: 8,
  loopSeconds: [41, 53, 67],
  items: [
    {x: 14, y: 14, size: 26, alpha: 0.04},
    {x: 50, y: 52, size: 34, alpha: 0.06},
  ],
};

export interface StateBackdropProps {
  theme: QuizTheme;
  /** Hex accent of the level. */
  accent: string;
  blobs?: BackdropBlobsSpec;
  frame?: number;
}

/** Seeded start phases (radians) per blob and axis: same on every render. */
export const blobPhases = (count: number): [number, number][] => {
  const r = makeRandom(707);
  return Array.from({length: count}, () => [r() * Math.PI * 2, r() * Math.PI * 2]);
};

/** Soft blobs in the level accent that give the glass panels something to blur. Drift is a seeded sine of the frame. */
export const StateBackdrop: React.FC<StateBackdropProps> = ({theme, accent, blobs = DEFAULT_BLOBS, frame}) => {
  const {seconds, u} = useFxClock(theme, frame);
  const TAU = Math.PI * 2;
  const ph = blobPhases(blobs.items.length);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {blobs.items.map((b, i) => {
        const loop = blobs.loopSeconds[i % blobs.loopSeconds.length];
        const dx = blobs.driftPx * u * Math.sin((seconds / loop) * TAU + ph[i][0]);
        const dy = blobs.driftPx * u * Math.sin((seconds / (loop * 1.3)) * TAU + ph[i][1]);
        const light = `color-mix(in srgb, ${accent} ${Math.round(b.alpha * 100)}%, transparent)`;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`,
              background: `radial-gradient(ellipse ${b.size}% ${b.size * 1.6}% at ${b.x}% ${b.y}%, ${light}, transparent 70%)`,
            }}
          />
        );
      })}
    </div>
  );
};
