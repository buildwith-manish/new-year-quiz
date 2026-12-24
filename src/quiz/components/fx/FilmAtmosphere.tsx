import React from 'react';
import {rgba} from '../../../kit/tokens';
import type {QuizTheme} from '../../theme';
import {useFxClock} from './clock';
import {makeRandom} from './seeded';

export interface FilmOptions {
  /** Max parallax travel of the glow, reference units. The grid moves by `gridShare` of it, the other way. */
  driftPx: number;
  gridShare: number;
  /** Seconds per drift loop (x, y). Long: the motion is felt, not seen. */
  loopSeconds: readonly [number, number];
  /** White glow strength (alpha at the centre; 0 = off) and size (% of the frame). */
  glow: number;
  glowSize: number;
  /** Hairline grid alpha (0 = off) and cell (reference units). */
  gridAlpha: number;
  gridCell: number;
  /** Vignette alpha at the corners (0 = off) and where it starts (% of the radius). */
  vignette: number;
  vignetteStart: number;
  /** Film grain overlay opacity (0 = off; keep it at 0.025 to 0.05 so text stays crisp). */
  grainOpacity: number;
  /** Grain tile (px), distinct seeds, re-seeds per second, feTurbulence base frequency. */
  grainTile: number;
  grainSeeds: number;
  grainHz: number;
  grainFrequency: number;
}

export const FILM_DEFAULTS: FilmOptions = {
  driftPx: 8,
  gridShare: 0.5,
  loopSeconds: [47, 61],
  glow: 0,
  glowSize: 58,
  gridAlpha: 0,
  gridCell: 64,
  vignette: 0.32,
  vignetteStart: 56,
  grainOpacity: 0.025,
  grainTile: 256,
  grainSeeds: 12,
  grainHz: 30,
  grainFrequency: 0.85,
};

export interface FilmAtmosphereProps {
  theme: QuizTheme;
  options?: Partial<FilmOptions>;
  /** Pass the VIDEO frame, so the atmosphere is the same on both sides of every cut. */
  frame?: number;
}

const PH = (() => {
  const r = makeRandom(606);
  return Array.from({length: 4}, () => r() * Math.PI * 2);
})();

/** Data URI of one grain tile. Built from the seed only. */
export const noiseUri = (seed: number, tile: number, frequency: number): string => {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'>` +
    `<filter id='n' x='0' y='0' width='100%' height='100%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='saturate' values='0'/>` +
    `</filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

const noiseCache = new Map<string, string>();
const noise = (seed: number, tile: number, frequency: number): string => {
  const key = `${seed}:${tile}:${frequency}`;
  let v = noiseCache.get(key);
  if (!v) noiseCache.set(key, (v = noiseUri(seed, tile, frequency)));
  return v;
};

/**
 * Depth, vignette and film grain for a whole video: mount it ONCE above the scenes with the video frame.
 * Layers: parallax glow, a faint grid drifting the other way, a vignette, and fine grain re-seeded `grainHz` times a
 * second (reads as grain, not shimmer, and breaks up gradient banding). All pure functions of the frame.
 */
export const FilmAtmosphere: React.FC<FilmAtmosphereProps> = ({theme, options, frame}) => {
  const o = {...FILM_DEFAULTS, ...options};
  const {seconds, u} = useFxClock(theme, frame);
  const TAU = Math.PI * 2;
  const dx = o.driftPx * Math.sin((seconds / o.loopSeconds[0]) * TAU + PH[0]);
  const dy = o.driftPx * Math.sin((seconds / o.loopSeconds[1]) * TAU + PH[1]);
  const seed = Math.floor(seconds * o.grainHz) % o.grainSeeds;
  const off = (seed * 97) % o.grainTile;
  const cell = o.gridCell * u;
  const white = (a: number) => rgba('#FFFFFF', a);
  const black = (a: number) => rgba('#000000', a);
  const fill = {position: 'absolute', inset: 0} as const;
  const mask = `radial-gradient(ellipse 70% 65% at 50% 45%, ${black(1)} 20%, ${black(0)} 85%)`;
  return (
    <div style={{...fill, pointerEvents: 'none'}}>
      {o.glow > 0 ? (
        <div
          style={{
            ...fill,
            transform: `translate(${(dx * u).toFixed(2)}px, ${(dy * u).toFixed(2)}px)`,
            background: `radial-gradient(ellipse ${o.glowSize}% ${o.glowSize}% at 50% 38%, ${white(o.glow)}, ${white(0)} 70%)`,
          }}
        />
      ) : null}
      {o.gridAlpha > 0 ? (
        <div
          style={{
            ...fill,
            backgroundImage: `linear-gradient(${white(o.gridAlpha)} ${u}px, ${black(0)} ${u}px), linear-gradient(90deg, ${white(o.gridAlpha)} ${u}px, ${black(0)} ${u}px)`,
            backgroundSize: `${cell}px ${cell}px`,
            backgroundPosition: `${(-dx * u * o.gridShare).toFixed(2)}px ${(-dy * u * o.gridShare).toFixed(2)}px`,
            WebkitMaskImage: mask,
            maskImage: mask,
          }}
        />
      ) : null}
      {o.vignette > 0 ? <div style={{...fill, background: `radial-gradient(ellipse at center, ${black(0)} ${o.vignetteStart}%, ${black(o.vignette)} 100%)`}} /> : null}
      {o.grainOpacity > 0 ? (
        <div
          style={{
            ...fill,
            backgroundImage: noise(seed + 1, o.grainTile, o.grainFrequency),
            backgroundSize: `${o.grainTile * u}px ${o.grainTile * u}px`,
            backgroundPosition: `${off}px ${(off * 3) % o.grainTile}px`,
            opacity: o.grainOpacity,
            mixBlendMode: 'overlay',
          }}
        />
      ) : null}
    </div>
  );
};
