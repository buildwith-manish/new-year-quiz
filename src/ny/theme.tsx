import React from 'react';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Audio, Easing, Sequence, getStaticFiles, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

for (const weight of ['600', '700']) loadFont({family: 'NYInter', weight, url: staticFile(`kit/fonts/inter-latin-${weight}-normal.woff2`)});
export const FPS = 60;
export const FONT = 'NYInter, Inter, sans-serif';
export const GOLD = '#FFD60A';
/** One accent per round: party pink, mint, violet. */
export const ACCENTS = ['#FF3D81', '#19E3C2', '#A06BFF'];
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

/** Dance-floor backdrop: round-coloured glow, sweeping spotlights, string lights and falling confetti. */
export const Background: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% -10%, ${accent}66, transparent 60%), linear-gradient(#160c3d, #05030f)`, overflow: 'hidden'}}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', top: -200, left: 280 + i * 660 - 210, width: 420, height: 1900, transformOrigin: '50% 0%',
          transform: `rotate(${Math.sin(frame / 110 + i * 1.7) * 24}deg)`, clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
          background: `linear-gradient(${i % 2 ? GOLD : accent}55, transparent 85%)`}} />
      ))}
      {Array.from({length: 70}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`x${i}`) * 2560, top: ((random(`y${i}`) * 1500 + frame * (0.6 + random(`s${i}`))) % 1500) - 30,
          width: 10, height: 20, borderRadius: 3, background: PARTY[i % PARTY.length], opacity: 0.45, transform: `rotate(${frame * 2 + i * 40}deg)`}} />
      ))}
      {Array.from({length: 33}, (_, i) => {
        const color = PARTY[i % 5];
        return (
          <div key={i} style={{position: 'absolute', left: i * 80 - 10, top: 4 + Math.abs(Math.sin((i * Math.PI) / 8)) * 24, width: 18, height: 18, borderRadius: 9,
            background: color, boxShadow: `0 0 26px 4px ${color}`, opacity: 0.55 + 0.45 * Math.sin(frame / 14 + i * 2)}} />
        );
      })}
    </AbsoluteFill>
  );
};

/** Three bursts and an expanding shockwave, used to open each round. */
export const FireworkTransition: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const wave = interpolate(frame, [0, 36], [0, 1], CLAMP);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 1280 - 1600 * wave, top: 720 - 1600 * wave, width: 3200 * wave, height: 3200 * wave, borderRadius: '50%',
        border: `${90 * (1 - wave)}px solid ${accent}`, boxSizing: 'border-box', opacity: 1 - wave}} />
      <Firework x={430} y={420} at={0} color={accent} size={380} />
      <Firework x={2130} y={420} at={14} color={GOLD} size={380} />
      <Firework x={520} y={1100} at={34} color="#FFFFFF" />
      <Firework x={2040} y={1100} at={48} color={accent} />
      <Sfx name="whoosh-fast-1" />
    </AbsoluteFill>
  );
};

export const Title: React.FC<{top: string; main: string; bottom: string; accent: string}> = ({top, main, bottom, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 11}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: FONT, textAlign: 'center', transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s)}}>
      <div style={{fontSize: 70, fontWeight: 600, color: GOLD}}>{top}</div>
      <div style={{fontSize: 160, fontWeight: 700, margin: '20px 160px', textShadow: `0 0 40px ${accent}, 0 8px 0 rgba(0,0,0,0.45)`}}>{main}</div>
      <div style={{fontSize: 70, fontWeight: 600}}>{bottom}</div>
    </AbsoluteFill>
  );
};

/** The year card flips over from 2026 to 2027. */
export const YearFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [30, 45], [0, 90], {...CLAMP, easing: Easing.in(Easing.quad)});
  const back = spring({frame: frame - 45, fps: FPS, config: {damping: 11}});
  const flipped = frame >= 45;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <Firework x={420} y={450} at={50} color="#FF3D81" size={360} />
      <Firework x={2140} y={450} at={56} color="#19E3C2" size={360} />
      <div style={{width: 1300, height: 600, borderRadius: 80, background: '#120a33', border: `10px solid ${GOLD}`, boxShadow: `0 0 100px ${GOLD}88`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 420, color: GOLD,
        transform: `perspective(2400px) rotateX(${flipped ? -90 * (1 - back) : out}deg)`}}>
        {flipped ? '2027' : '2026'}
      </div>
      <Sequence from={45}><Sfx name="brand-chime-1" /></Sequence>
    </AbsoluteFill>
  );
};
