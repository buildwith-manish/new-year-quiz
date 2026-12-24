import React from 'react';
import {refFrame, type QuizTheme} from '../../theme';
import {useFxClock} from '../../components/fx/clock';

/** One bulb. Colours and counts come from the episode and the theme variant, never from here. */
export interface Bulb {
  /** Hex colour when lit. */
  color: string;
  /** Larger glow and halo (a bonus round). */
  emphasis?: boolean;
}

export interface LightGeometry {
  /** Wire band, reference units: the wire's highest y and the sag below it. */
  wireTop: number;
  wireSag: number;
  /** The wire's highest point (x) and the distance between swags. */
  swagPeakX: number;
  swagPeriod: number;
  /** First and last bulb x, as an inset from each side. */
  inset: number;
  bulbW: number;
  bulbH: number;
  /** Bulb top below the wire. */
  hang: number;
}

export const LIGHT_GEOMETRY: LightGeometry = {wireTop: 40, wireSag: 14, swagPeakX: 100, swagPeriod: 247, inset: 40, bulbW: 14, bulbH: 19, hang: 3};

export interface LightColors {
  /** Dim colour of an unlit bulb and its edge. */
  off: string;
  offEdge: string;
  wire: string;
  cap: string;
}

/** Unlit bulbs are dim blue-grey glass. */
export const LIGHT_COLORS: LightColors = {off: 'rgba(120,135,165,0.28)', offEdge: 'rgba(170,185,215,0.35)', wire: 'rgba(170,185,215,0.38)', cap: 'rgba(120,135,165,0.55)'};

/** Quieter values when every bulb is lit at once (the ending). */
const ALL_MODE = {glow: 1, bloomSize: 0.7, bloomAlpha: 0.5, ripple: 0.5} as const;
/** Seconds the glow pop lasts. */
export const POP_SECONDS = 14 / 30;
/** Sway: a slow travelling wave along the wire. Reference units peak, seconds per cycle, wavelength. */
const SWAY = {amp: 1.6, periodSeconds: 6, waveLen: 1280 * 4} as const;

/** 0..1: quick rise, soft fall. 0 outside the pop. */
export const pop = (seconds: number): number => {
  if (seconds < 0 || seconds >= POP_SECONDS) return 0;
  return Math.sin(Math.PI * Math.pow(seconds / POP_SECONDS, 0.6));
};

export const swayAt = (x: number, seconds: number): number => SWAY.amp * Math.sin(2 * Math.PI * (seconds / SWAY.periodSeconds - x / SWAY.waveLen));

/** The wire's y at x (reference units), before sway. */
export const wireY = (g: LightGeometry, x: number): number => g.wireTop + g.wireSag / 2 - (g.wireSag / 2) * Math.cos((2 * Math.PI * (x - g.swagPeakX)) / g.swagPeriod);

/** Bulb x positions, evenly spread from `inset` to `width - inset`. */
export const bulbXs = (count: number, width: number, inset: number): number[] => {
  if (count <= 1) return [width / 2];
  const step = (width - 2 * inset) / (count - 1);
  return Array.from({length: count}, (_, i) => inset + i * step);
};

const hex2 = (v: number): string => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');

export interface LightStringProps {
  theme: QuizTheme;
  bulbs: readonly Bulb[];
  /** Bulbs 0..litUpTo-1 are lit. */
  litUpTo: number;
  /** The bulb whose pop plays now (0-based). */
  pulseIndex?: number;
  /** Seconds since that bulb lit. 0 = the frame it lights, negative = not yet (still dim). Drives the glow pop. */
  pulseSeconds?: number;
  /** 'all' = the ending: every bulb glows and a soft ripple runs along the string while pulseSeconds advances. */
  mode?: 'progress' | 'all';
  geometry?: LightGeometry;
  colors?: LightColors;
  frame?: number;
}

/**
 * A string of bulbs on a thin wire that sags in gentle waves along the top. Bulb n is entry n of `bulbs`.
 * Stateless: the same props give the same picture, so a part started alone renders the same as in the full video.
 * The slot counter pill is a HUD piece and is not part of this component.
 */
export const LightString: React.FC<LightStringProps> = ({theme, bulbs, litUpTo, pulseIndex, pulseSeconds = 0, mode = 'progress', geometry = LIGHT_GEOMETRY, colors = LIGHT_COLORS, frame}) => {
  const {seconds, u} = useFxClock(theme, frame);
  const rf = refFrame(theme.canvas);
  const g = geometry;
  const all = mode === 'all';
  const xs = bulbXs(bulbs.length, rf.w, g.inset);
  const bottom = g.wireTop + g.wireSag + g.hang + g.bulbH;
  const pts: string[] = [];
  for (let x = 0; x <= rf.w; x += 8) pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${(wireY(g, x) + swayAt(x, seconds)).toFixed(2)}`);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: rf.w * u, height: rf.h * u, pointerEvents: 'none'}}>
      <svg width={rf.w * u} height={(bottom + 3) * u} viewBox={`0 0 ${rf.w} ${bottom + 3}`} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={pts.join(' ')} fill="none" stroke={colors.wire} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
        {xs.map((x, i) => (
          <rect key={i} x={x - 2.5} y={wireY(g, x) + swayAt(x, seconds) - 0.5} width={5} height={g.hang + 2} rx={1.2} fill={colors.cap} />
        ))}
      </svg>
      {bulbs.map((b, i) => {
        const x = xs[i];
        const dy = swayAt(x, seconds);
        const top = wireY(g, x) + g.hang + dy;
        const isPulse = !all && i === pulseIndex;
        const lit = all || i < litUpTo || (isPulse && pulseSeconds >= 0);
        const p = isPulse ? pop(pulseSeconds) : all ? ALL_MODE.ripple * pop(pulseSeconds - (i * 0.8) / 30) : 0;
        const glow = (all ? ALL_MODE.glow : 1) * (1 + (b.emphasis ? 1.9 : 1.4) * p) * 1.15;
        const haloSize = (b.emphasis ? 64 : 48) * p;
        const bloomSize = (b.emphasis ? 46 : 40) * (all ? ALL_MODE.bloomSize : 1);
        const bloomA = all ? ALL_MODE.bloomAlpha : 1;
        return (
          <React.Fragment key={i}>
            {lit ? (
              <div
                style={{
                  position: 'absolute',
                  left: (x - bloomSize / 2) * u,
                  top: (top + g.bulbH / 2 - bloomSize / 2) * u,
                  width: bloomSize * u,
                  height: bloomSize * u,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${b.color}${hex2(0x66 * bloomA)} 0%, ${b.color}${hex2(0x2e * bloomA)} 38%, ${b.color}00 72%)`,
                }}
              />
            ) : null}
            {p > 0 && lit ? (
              <div
                style={{
                  position: 'absolute',
                  left: (x - haloSize / 2) * u,
                  top: (top + g.bulbH / 2 - haloSize / 2) * u,
                  width: haloSize * u,
                  height: haloSize * u,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${b.color}88 0%, ${b.color}00 70%)`,
                  opacity: Math.min(1, p),
                }}
              />
            ) : null}
            <div
              style={{
                position: 'absolute',
                left: (x - g.bulbW / 2) * u,
                top: top * u,
                width: g.bulbW * u,
                height: g.bulbH * u,
                borderRadius: '50% 50% 50% 50% / 42% 42% 58% 58%',
                background: lit ? b.color : colors.off,
                border: lit ? 'none' : `${u}px solid ${colors.offEdge}`,
                boxShadow: lit ? `0 0 ${10 * glow * u}px ${b.color}, 0 0 ${26 * glow * u}px ${b.color}55` : 'none',
                boxSizing: 'border-box',
                transform: `scale(${1 + 0.22 * p})`,
                transformOrigin: '50% 0%',
              }}
            >
              <div style={{position: 'absolute', left: '24%', top: '14%', width: '30%', height: '34%', borderRadius: '50%', background: `rgba(255,255,255,${lit ? 0.5 : 0.16})`}} />
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
