import React from 'react';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Audio, Img, Sequence, getStaticFiles, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

for (const weight of ['600', '700']) loadFont({family: 'NYInter', weight, url: staticFile(`kit/fonts/inter-latin-${weight}-normal.woff2`)});
export const FPS = 60;
export const FONT = 'NYInter, Inter, sans-serif';
export const GOLD = '#FFD60A';
export const RED = '#FF3B30';
export const NAVY = '#10153a';
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const PARTY = [GOLD, '#FF375F', '#64D2FF', '#FFFFFF'];
export const findFile = (base: string): string | null =>
  getStaticFiles().find((f) => ['png', 'jpg', 'jpeg', 'webp', 'mp3', 'wav'].some((e) => f.name.toLowerCase() === `${base}.${e}`.toLowerCase()))?.name ?? null;
export const Sfx: React.FC<{name: string; volume?: number}> = ({name, volume = 0.6}) => <Audio src={staticFile(`kit/sfx/${name}.wav`)} volume={volume} />;

const Firework: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame() + i * 37;
  const period = 150;
  const t = (frame % period) / 80;
  if (t > 1) return null;
  const seed = `${i}-${Math.floor(frame / period)}`;
  const x = 150 + random(`fx${seed}`) * 2260;
  const y = 120 + random(`fy${seed}`) * 600;
  const color = [GOLD, '#FF375F', '#64D2FF', '#FFFFFF'][Math.floor(random(`fc${seed}`) * 4)];
  const r = 260 * (1 - Math.pow(1 - t, 3));
  return (
    <>
      {Array.from({length: 24}, (_, k) => (
        <div key={k} style={{position: 'absolute', left: x + Math.cos((k / 24) * Math.PI * 2) * r, top: y + Math.sin((k / 24) * Math.PI * 2) * r + 90 * t * t,
          width: 12, height: 12, borderRadius: 6, background: color, boxShadow: `0 0 24px ${color}`, opacity: 1 - t}} />
      ))}
    </>
  );
};

export const Background: React.FC<{fireworks?: number}> = ({fireworks = 2}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 0%, #1d2460, #05050f 70%)'}}>
      {Array.from({length: fireworks}, (_, i) => <Firework key={i} i={i} />)}
      {Array.from({length: 60}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`x${i}`) * 2560, top: ((random(`y${i}`) * 1500 + frame * (0.5 + random(`s${i}`))) % 1500) - 30,
          width: 8, height: 18, background: i % 3 ? GOLD : '#E8E8F0', opacity: 0.4, transform: `rotate(${frame * 2 + i * 40}deg)`}} />
      ))}
    </AbsoluteFill>
  );
};

export const Title: React.FC<{top: string; main: string; bottom: string}> = ({top, main, bottom}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: FONT, textAlign: 'center', transform: `scale(${0.85 + 0.15 * s})`, opacity: s}}>
      <div style={{fontSize: 70, fontWeight: 600, color: GOLD}}>{top}</div>
      <div style={{fontSize: 160, fontWeight: 700, margin: '20px 120px', textShadow: `0 0 60px ${GOLD}99`}}>{main}</div>
      <div style={{fontSize: 70, fontWeight: 600}}>{bottom}</div>
    </AbsoluteFill>
  );
};

/** Opening: the year card flips over from 2026 to 2027. */
export const YearFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const turn = spring({frame: frame - 36, fps, config: {damping: 14, mass: 0.9}});
  const face: React.CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 72, border: `10px solid ${GOLD}`,
    background: NAVY, boxShadow: `0 0 120px ${GOLD}66`, display: 'flex', alignItems: 'center', justifyContent: 'center'};
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 380, color: GOLD}}>
      <div style={{width: 1300, height: 640, position: 'relative', transformStyle: 'preserve-3d', transform: `perspective(2600px) rotateX(${turn * 180}deg)`}}>
        <div style={face}>2026</div>
        <div style={{...face, transform: 'rotateX(180deg)'}}>2027</div>
      </div>
      <Sequence from={36}><Sfx name="brand-chime-1" /></Sequence>
    </AbsoluteFill>
  );
};

/** A band of light that crosses its parent once. The parent must clip it. */
export const Shine: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 45) return null;
  const x = interpolate(frame, [at, at + 45], [-60, 140], CLAMP);
  return (
    <div style={{position: 'absolute', top: '-20%', height: '140%', width: '35%', left: `${x}%`, transform: 'skewX(-18deg)',
      background: 'linear-gradient(90deg, transparent, rgba(255,236,150,0.85), transparent)'}} />
  );
};

export const Confetti: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const t = (useCurrentFrame() - at) / FPS;
  if (t < 0 || t > 1.8) return null;
  return (
    <>
      {Array.from({length: 110}, (_, i) => {
        const angle = -Math.PI * (0.04 + 0.92 * random(`ca${i}`));
        const speed = 700 + 1300 * random(`cs${i}`);
        const travel = (1 - Math.exp(-3 * t)) / 3;
        return (
          <div key={i} style={{position: 'absolute', left: x + Math.cos(angle) * speed * travel * 1.5, top: y + Math.sin(angle) * speed * travel * 1.8 + 500 * t * t,
            width: 16, height: 28, background: PARTY[i % 4], opacity: interpolate(t, [1.1, 1.8], [1, 0], CLAMP),
            transform: `rotate(${t * 500 + i * 47}deg) scaleX(${Math.cos(t * 9 + i)})`}} />
        );
      })}
    </>
  );
};

/** Diagonal gold band. It covers the whole frame at local frame WIPE_COVER, where the cut happens underneath. */
export const WIPE_COVER = 24;
export const WIPE = 36;
export const GoldWipe: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, WIPE_COVER, WIPE], [-4100, -520, 3000], CLAMP);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 0, left: x, width: 3600, height: 1440, transform: 'skewX(-14deg)',
        background: 'linear-gradient(90deg, #8a6a00, #FFD60A 18%, #fff3b0 50%, #FFD60A 82%, #8a6a00)'}} />
      <Sfx name="swipe-1" volume={0.35} />
    </AbsoluteFill>
  );
};

/** Timed firework bursts. Callers place these behind any text. */
export const Bursts: React.FC<{count: number; every: number; radius: number; seed: string}> = ({count, every, radius, seed}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({length: count}, (_, i) => {
        const t = (frame - i * every) / 80;
        if (t < 0 || t > 1) return null;
        const x = 300 + random(`${seed}x${i}`) * 1960;
        const y = 250 + random(`${seed}y${i}`) * 850;
        const color = PARTY[i % 4];
        const r = radius * (1 - Math.pow(1 - t, 3));
        return Array.from({length: 56}, (_, k) => {
          const a = (k / 56) * Math.PI * 2;
          const d = r * (k % 2 ? 0.62 : 1);
          return (
            <div key={`${i}-${k}`} style={{position: 'absolute', left: x + Math.cos(a) * d, top: y + Math.sin(a) * d + 110 * t * t,
              width: 16, height: 16, borderRadius: 8, background: color, boxShadow: `0 0 30px ${color}`, opacity: 1 - t * t}} />
          );
        });
      })}
    </AbsoluteFill>
  );
};

/** Opens a new round: a quick gold flash, then large bursts behind the round title. */
export const RoundFireworks: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: GOLD, opacity: interpolate(frame, [0, 24], [0.9, 0], CLAMP)}} />
      <Bursts count={9} every={10} radius={520} seed="round" />
      {[0, 30, 60].map((f, i) => <Sequence key={f} from={f}><Sfx name={`impact-soft-${i + 1}`} volume={0.45} /></Sequence>)}
    </AbsoluteFill>
  );
};
