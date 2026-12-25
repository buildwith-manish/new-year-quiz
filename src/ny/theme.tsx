import React from 'react';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Audio, Easing, Sequence, getStaticFiles, interpolate, interpolateColors, random, spring, staticFile, useCurrentFrame} from 'remotion';

for (const weight of ['400', '500', '600', '700']) loadFont({family: 'NYInter', weight, url: staticFile(`kit/fonts/inter-display-latin-${weight}-normal.woff2`)});
export const FPS = 60;
export const FONT = 'NYInter, Inter, sans-serif';
/** iOS spring: quick, with a small overshoot. */
export const pop = (frame: number) => spring({frame, fps: FPS, config: {damping: 15, stiffness: 140, mass: 0.8}});
/** Frosted-glass material. */
export const GLASS: React.CSSProperties = {background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(50px) saturate(1.8)',
  boxShadow: 'inset 0 2px 1px rgba(255,255,255,0.35), 0 30px 60px rgba(0,0,0,0.25)'};
export const GOLD = '#FFD60A';
/** One accent per round: party pink, mint, violet. */
export const ACCENTS = ['#FF375F', '#30D5C8', '#BF5AF2'];
const PARTY = [GOLD, '#FF3D81', '#19E3C2', '#A06BFF', '#64D2FF', '#FFFFFF'];
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** iOS system colour pairs, one set per question in turn: [A from, A to, B from, B to]. */
export const PALETTES = [
  ['#FF9F0A', '#FF375F', '#40C8FF', '#5E5CE6'],
  ['#FF5E7E', '#C644FC', '#3DDC84', '#0A9E9A'],
  ['#FFB340', '#FF6A00', '#7D7AFF', '#3634A3'],
  ['#FF6482', '#D70F5B', '#30D5C8', '#0A72E8'],
  ['#DA8FFF', '#7D2AE8', '#FF8A3D', '#E8364F'],
  ['#34C759', '#00875A', '#FF5CA8', '#9B3FD4'],
];
/** Exit progress (0 to 1) over the last `len` frames before `end`. */
export const leaving = (frame: number, end: number, len = 18) => interpolate(frame, [end - len, end - 1], [0, 1], {...CLAMP, easing: Easing.in(Easing.cubic)});
export const findFile = (base: string): string | null =>
  getStaticFiles().find((f) => ['png', 'jpg', 'jpeg', 'webp', 'mp3', 'wav'].some((e) => f.name.toLowerCase() === `${base}.${e}`.toLowerCase()))?.name ?? null;
export const Sfx: React.FC<{name: string; volume?: number}> = ({name, volume = 0.6}) => <Audio src={staticFile(`kit/sfx/${name}.wav`)} volume={volume} />;

/** A single firework that explodes at `at` frames. */
export const Firework: React.FC<{x: number; y: number; at: number; color: string; size?: number}> = ({x, y, at, color, size = 280}) => {
  const t = (useCurrentFrame() - at) / 80;
  if (t < 0 || t > 1) return null;
  const spread = Easing.out(Easing.cubic)(t);
  return (
    <>
      {Array.from({length: 48}, (_, k) => {
        const angle = (k / 24) * Math.PI * 2;
        const r = size * spread * (k < 24 ? 1 : 0.55);
        return (
          <div key={k} style={{position: 'absolute', left: x + Math.cos(angle) * r - 7, top: y + Math.sin(angle) * r + 90 * t * t - 7,
            width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 28px ${color}`, opacity: 1 - t * t}} />
        );
      })}
    </>
  );
};

/** Confetti thrown upward from one point; starts on the sequence's frame 0. */
export const Confetti: React.FC<{x: number; y: number; seed: string; count?: number}> = ({x, y, seed, count = 70}) => {
  const frame = useCurrentFrame();
  if (frame < 0) return null;
  const t = frame / FPS;
  return (
    <>
      {Array.from({length: count}, (_, i) => {
        const angle = -Math.PI / 2 + (random(`${seed}a${i}`) - 0.5) * 2.1;
        const speed = 900 + random(`${seed}v${i}`) * 1500;
        return (
          <div key={i} style={{position: 'absolute', left: x + Math.cos(angle) * speed * t, top: y + Math.sin(angle) * speed * t + 1100 * t * t,
            width: 18, height: 30, borderRadius: 4, background: PARTY[i % PARTY.length], opacity: interpolate(t, [1.3, 2], [1, 0], CLAMP),
            transform: `rotate(${frame * 7 + i * 47}deg) scaleX(${Math.cos(frame / 6 + i)})`}} />
        );
      })}
    </>
  );
};

/** Wallpaper: soft colour fields drifting slowly. Colours cross-fade from the previous scene. */
export const Background: React.FC<{from: string[]; to: string[]; since: number}> = ({from, to, since}) => {
  const frame = useCurrentFrame();
  const mix = (i: number) => interpolateColors(frame - since, [0, 45], [from[i], to[i]]);
  const blob = (i: number, color: string, x: number, y: number, size: number, opacity: number) => (
    <div style={{position: 'absolute', left: x - size / 2 + Math.sin(frame / 210 + i * 2) * 220, top: y - size / 2 + Math.cos(frame / 260 + i) * 170,
      width: size, height: size, borderRadius: '50%', opacity, background: `radial-gradient(closest-side, ${color}, transparent)`}} />
  );
  return (
    <AbsoluteFill style={{background: '#080714', overflow: 'hidden'}}>
      {blob(0, mix(0), 250, 150, 2100, 0.62)}
      {blob(1, mix(1), 900, 1500, 1700, 0.45)}
      {blob(2, mix(2), 2350, 1250, 2100, 0.55)}
      {blob(3, mix(3), 1800, 0, 1600, 0.5)}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Large title, iOS style: the words come into focus one after another, then the screen recedes. */
export const Title: React.FC<{top: string; main: string; bottom: string; accent: string; length: number; step?: number}> = ({top, main, bottom, accent, length, step}) => {
  const frame = useCurrentFrame();
  const out = leaving(frame, length);
  const rise = (delay: number): React.CSSProperties => {
    const k = pop(frame - delay);
    return {opacity: Math.min(1, Math.max(0, k)), transform: `translateY(${(1 - k) * 70}px)`, filter: k < 0.98 ? `blur(${Math.max(0, 1 - k) * 24}px)` : undefined};
  };
  const words = main.split(' ');
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: FONT, textAlign: 'center',
      opacity: 1 - out, transform: `scale(${1 - out * 0.06})`}}>
      <div style={{...rise(0), ...GLASS, fontSize: 56, fontWeight: 600, padding: '22px 56px', borderRadius: 100}}>{top}</div>
      <div style={{fontSize: 210, lineHeight: 1.05, fontWeight: 700, letterSpacing: '-0.04em', margin: '60px 150px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 50}}>
        {words.map((word, i) => <span key={i} style={{...rise(6 + i * 5), textShadow: `0 20px 90px ${accent}99`}}>{word}</span>)}
      </div>
      <div style={{...rise(10 + words.length * 5), fontSize: 68, fontWeight: 500, color: 'rgba(235,235,245,0.75)'}}>{bottom}</div>
      {step ? (
        <div style={{...rise(14 + words.length * 5), display: 'flex', gap: 20, marginTop: 80}}>
          {[1, 2, 3].map((i) => <div key={i} style={{width: i === step ? 180 : 60, height: 16, borderRadius: 8, background: i <= step ? 'white' : 'rgba(255,255,255,0.22)'}} />)}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** An iOS picker wheel that spins through the years and settles on 2027. */
export const YearFlip: React.FC<{length: number}> = ({length}) => {
  const frame = useCurrentFrame();
  const at = 2021 + 6 * spring({frame: frame - 8, fps: FPS, config: {damping: 17, stiffness: 55, mass: 1}});
  const out = leaving(frame, length);
  const landed = interpolate(frame, [62, 80], [0, 1], CLAMP);
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white', opacity: 1 - out, transform: `scale(${1 + out * 0.12})`}}>
      <Firework x={420} y={720} at={66} color="#FF375F" size={380} />
      <Firework x={2140} y={720} at={72} color="#30D5C8" size={380} />
      <div style={{...GLASS, position: 'absolute', left: 680, top: 545, width: 1200, height: 350, borderRadius: 100}} />
      {Array.from({length: 11}, (_, i) => 2021 + i).map((year) => {
        const d = year - at;
        if (Math.abs(d) > 2.6) return null;
        const near = Math.max(0, 1 - Math.abs(d));
        return (
          <div key={year} style={{position: 'absolute', width: '100%', top: 720 - 200 + Math.sin(d * 0.55) * 620, height: 400, lineHeight: '400px', textAlign: 'center',
            fontSize: 320, fontWeight: 700, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', opacity: 0.18 + 0.82 * near - Math.max(0, Math.abs(d) - 2) * 0.3,
            transform: `perspective(1800px) rotateX(${-d * 30}deg) scale(${1 - Math.abs(d) * 0.1})`,
            color: year === 2027 ? interpolateColors(landed, [0, 1], ['#FFFFFF', GOLD]) : 'white'}}>{year}</div>
        );
      })}
      <Sequence from={55}><Sfx name="brand-chime-1" /></Sequence>
    </AbsoluteFill>
  );
};
