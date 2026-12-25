import React from 'react';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Audio, Easing, Sequence, getStaticFiles, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';

for (const weight of ['500', '600', '700']) loadFont({family: 'NYInter', weight, url: staticFile(`kit/fonts/inter-display-latin-${weight}-normal.woff2`)});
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

/** Wallpaper: large soft colour fields drifting slowly, tinted by the round. */
export const Background: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const blob = (i: number, color: string, x: number, y: number, s: number) => (
    <div style={{position: 'absolute', left: x - s / 2 + Math.sin(frame / 240 + i * 2) * 180, top: y - s / 2 + Math.cos(frame / 300 + i) * 140,
      width: s, height: s, borderRadius: '50%', background: `radial-gradient(closest-side, ${color}, transparent)`}} />
  );
  return (
    <AbsoluteFill style={{background: '#0B0826', overflow: 'hidden'}}>
      {blob(0, `${accent}aa`, 300, 100, 2000)}
      {blob(1, '#0A84FF80', 2300, 1300, 1900)}
      {blob(2, '#5E5CE680', 1500, 200, 1600)}
    </AbsoluteFill>
  );
};

/** Centred large title, iOS style: each line rises into place in turn. */
export const Title: React.FC<{top: string; main: string; bottom: string; accent: string}> = ({top, main, bottom, accent}) => {
  const frame = useCurrentFrame();
  const rise = (delay: number): React.CSSProperties => {
    const s = pop(frame - delay);
    return {opacity: Math.min(1, s), transform: `translateY(${(1 - s) * 80}px)`};
  };
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: FONT, textAlign: 'center'}}>
      <div style={{...rise(0), ...GLASS, fontSize: 60, fontWeight: 600, padding: '24px 56px', borderRadius: 100}}>{top}</div>
      <div style={{...rise(6), fontSize: 190, lineHeight: 1.08, fontWeight: 700, letterSpacing: '-0.035em', margin: '56px 180px', textShadow: `0 20px 80px ${accent}88`}}>{main}</div>
      <div style={{...rise(12), fontSize: 68, fontWeight: 500, opacity: 0.75 * Math.min(1, pop(frame - 12))}}>{bottom}</div>
    </AbsoluteFill>
  );
};

/** 2026 rolls over to 2027 like an iOS picker wheel. */
export const YearFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const s = pop(frame - 40);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: 'white'}}>
      <Firework x={420} y={450} at={50} color="#FF375F" size={360} />
      <Firework x={2140} y={450} at={56} color="#30D5C8" size={360} />
      <div style={{...GLASS, width: 1300, height: 600, borderRadius: 140, display: 'flex', justifyContent: 'center', overflow: 'hidden', fontSize: 440, fontWeight: 700,
        lineHeight: '600px', letterSpacing: '-0.04em', transform: `scale(${0.85 + 0.15 * pop(frame)})`}}>
        <span>202</span>
        <span style={{display: 'flex', flexDirection: 'column', height: 600, transform: `translateY(${-600 * s}px)`}}><span>6</span><span style={{color: GOLD}}>7</span></span>
      </div>
      <Sequence from={45}><Sfx name="brand-chime-1" /></Sequence>
    </AbsoluteFill>
  );
};
