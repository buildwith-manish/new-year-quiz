import React from 'react';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Audio, Img, Sequence, getStaticFiles, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

for (const weight of ['600', '700']) loadFont({family: 'NYInter', weight, url: staticFile(`kit/fonts/inter-latin-${weight}-normal.woff2`)});
export const FPS = 60;
export const FONT = 'NYInter, Inter, sans-serif';
export const GOLD = '#FFD60A';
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

/** Opening: the year rolls from 2026 to 2027. */
export const YearFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [40, 80], [0, -420], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 380, color: GOLD}}>
      <div style={{height: 420, overflow: 'hidden', lineHeight: '420px'}}>
        <div style={{transform: `translateY(${y}px)`}}><div>2026</div><div>2027</div></div>
      </div>
      <Sequence from={40}><Sfx name="brand-chime-1" /></Sequence>
    </AbsoluteFill>
  );
};
