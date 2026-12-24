import React from 'react';
import type {CSSProperties} from 'react';
import {refFrame, type QuizTheme} from '../../theme';
import {useFxClock} from '../../components/fx/clock';
import {makeRandom} from '../../components/fx/seeded';

export interface SnowConfig {
  count: number;
  seed: number;
  /** Radius range, reference units (tiny). */
  rMin: number;
  rMax: number;
  /** Fall speed, reference units per second (slow). */
  speedMin: number;
  speedMax: number;
  /** Sideways sway: amplitude (units) and period (seconds). */
  swayAmp: number;
  periodMin: number;
  periodMax: number;
  /** Peak opacity range (low). */
  alphaMin: number;
  alphaMax: number;
  /** Dots wrap this far above and below the frame so they never pop in view. */
  margin: number;
  /** Hex colour of the flakes. */
  color: string;
}

export const SNOW_DEFAULTS: SnowConfig = {
  count: 44,
  seed: 1225,
  rMin: 1.8,
  rMax: 7,
  speedMin: 9,
  speedMax: 24,
  swayAmp: 9,
  periodMin: 7,
  periodMax: 13,
  alphaMin: 0.2,
  alphaMax: 0.5,
  margin: 16,
  color: '#FFFFFF',
};

export interface Flake {
  x: number;
  y0: number;
  r: number;
  speed: number;
  alpha: number;
  amp: number;
  period: number;
  phase: number;
}

/** The flakes for a frame size: seeded, so the same config always gives the same snowfall. */
export const makeFlakes = (cfg: SnowConfig, w: number, h: number): Flake[] => {
  const rnd = makeRandom(cfg.seed);
  return Array.from({length: cfg.count}, () => ({
    x: rnd() * w,
    y0: rnd() * (h + cfg.margin * 2),
    r: cfg.rMin + rnd() * (cfg.rMax - cfg.rMin),
    speed: cfg.speedMin + rnd() * (cfg.speedMax - cfg.speedMin),
    alpha: cfg.alphaMin + rnd() * (cfg.alphaMax - cfg.alphaMin),
    amp: cfg.swayAmp * (0.5 + rnd() * 0.5),
    period: cfg.periodMin + rnd() * (cfg.periodMax - cfg.periodMin),
    phase: rnd() * Math.PI * 2,
  }));
};

const hexRgb = (hex: string): string => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
};

/** Position and style of one flake at `seconds`, as a soft radial dot (no blur filter, so it reads as out of focus). */
export const flakeStyle = (f: Flake, seconds: number, cfg: SnowConfig, h: number, u: number): CSSProperties => {
  const span = h + cfg.margin * 2;
  const y = ((f.y0 + f.speed * seconds) % span) - cfg.margin;
  const x = f.x + Math.sin((2 * Math.PI * seconds) / f.period + f.phase) * f.amp;
  // fade near the wrap edges so a dot never appears or vanishes abruptly
  const edge = Math.min(1, Math.max(0, Math.min(y + cfg.margin, h + cfg.margin - y) / cfg.margin));
  const rgb = hexRgb(cfg.color);
  return {
    position: 'absolute',
    left: (x - f.r) * u,
    top: (y - f.r) * u,
    width: f.r * 2 * u,
    height: f.r * 2 * u,
    borderRadius: '50%',
    opacity: edge,
    background: `radial-gradient(circle at 50% 50%, rgba(${rgb},${f.alpha}) 0%, rgba(${rgb},${f.alpha * 0.6}) 45%, rgba(${rgb},0) 100%)`,
    pointerEvents: 'none',
  };
};

export interface SnowProps {
  theme: QuizTheme;
  config?: Partial<SnowConfig>;
  /** Pass the VIDEO frame so the snow keeps falling across segments. */
  frame?: number;
}

const cache = new Map<string, Flake[]>();
const flakesFor = (cfg: SnowConfig, w: number, h: number): Flake[] => {
  const key = JSON.stringify([cfg, w, h]);
  let v = cache.get(key);
  if (!v) cache.set(key, (v = makeFlakes(cfg, w, h)));
  return v;
};

/** A light, slow snowfall of soft dots. Place it BEHIND the content; it never draws over text. */
export const Snow: React.FC<SnowProps> = ({theme, config, frame}) => {
  const cfg = {...SNOW_DEFAULTS, ...config};
  const {seconds, u} = useFxClock(theme, frame);
  const rf = refFrame(theme.canvas);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {flakesFor(cfg, rf.w, rf.h).map((f, i) => (
        <div key={i} style={flakeStyle(f, seconds, cfg, rf.h, u)} />
      ))}
    </div>
  );
};
