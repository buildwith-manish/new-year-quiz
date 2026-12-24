import React from 'react';
import {loadFont} from '@remotion/fonts';
import {AbsoluteFill, Audio, Easing, getStaticFiles, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';

for (const weight of ['600', '700']) {
  loadFont({family: 'QuizText', weight, url: staticFile(`kit/fonts/inter-latin-${weight}-normal.woff2`)});
  loadFont({family: 'QuizDisplay', weight, url: staticFile(`kit/fonts/inter-display-latin-${weight}-normal.woff2`)});
}
export const FPS = 60;
export const FONT = 'QuizText, sans-serif';
export const DISPLAY = 'QuizDisplay, QuizText, sans-serif';
export const C = {ink: '#FFFFFF', grey: '#A1A1AA', blue: '#0A84FF', green: '#30D158', orange: '#FF9F0A', red: '#FF453A', purple: '#BF5AF2', yellow: '#FFD60A'};
export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const SHADOW = '0 40px 90px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.14)';
export const GLASS: React.CSSProperties = {background: 'linear-gradient(160deg, rgba(58,58,72,0.92), rgba(24,24,32,0.92))', border: '2px solid rgba(255,255,255,0.14)', boxShadow: SHADOW};

export const findFile = (base: string): string | null =>
  getStaticFiles().find((f) => ['png', 'jpg', 'jpeg', 'webp', 'mp3', 'wav'].some((e) => f.name.toLowerCase() === `${base}.${e}`.toLowerCase()))?.name ?? null;
export const Sfx: React.FC<{name: string; volume?: number}> = ({name, volume = 0.6}) => <Audio src={staticFile(`kit/sfx/${name}.wav`)} volume={volume} />;

/** 0 to 1 with a soft iOS-like overshoot, starting at `at`. */
export const useSpring = (at = 0, damping = 16, stiffness = 170) =>
  spring({frame: useCurrentFrame() - at, fps: FPS, config: {damping, stiffness, mass: 0.9}});

export const PUSH = 32;
/** An opaque screen with an iOS navigation push: slides in from the right, then parallaxes left as the next one covers it. */
export const Screen: React.FC<{length: number; tint: string; first?: boolean; children: React.ReactNode}> = ({length, tint, first, children}) => {
  const frame = useCurrentFrame();
  const ease = {...CLAMP, easing: Easing.bezier(0.32, 0.72, 0, 1)};
  const enter = first ? 1 : interpolate(frame, [0, PUSH], [0, 1], ease);
  const leave = interpolate(frame, [length, length + PUSH], [0, 1], ease);
  const drift = Math.sin(frame / 90) * 4;
  return (
    <AbsoluteFill style={{transform: `translateX(${(1 - enter) * 2560 - leave * 760}px)`, borderRadius: enter < 1 ? 80 : 0, overflow: 'hidden',
      boxShadow: '-30px 0 80px rgba(0,0,0,0.6)', fontFamily: FONT, color: C.ink, fontWeight: 700,
      background: `radial-gradient(circle at ${14 + drift}% 8%, ${tint}4D, transparent 46%), radial-gradient(circle at ${88 - drift}% 96%, ${C.purple}33, transparent 50%), #07070C`}}>
      {children}
      <AbsoluteFill style={{background: 'black', opacity: leave * 0.45}} />
    </AbsoluteFill>
  );
};

/** Short burst of rounded confetti from a point. */
export const Confetti: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const t = (useCurrentFrame() - at) / FPS;
  if (t < 0 || t > 1.8) return null;
  const colors = [C.blue, C.green, C.orange, C.red, C.purple, C.yellow];
  return (
    <>
      {Array.from({length: 90}, (_, i) => {
        const angle = -Math.PI * (0.04 + 0.92 * random(`a${i}`));
        const travel = ((700 + 1300 * random(`s${i}`)) * (1 - Math.exp(-3 * t))) / 3;
        return (
          <div key={i} style={{position: 'absolute', left: x + Math.cos(angle) * travel * 1.5, top: y + Math.sin(angle) * travel * 1.8 + 500 * t * t,
            width: 22, height: i % 2 ? 22 : 36, borderRadius: 11, background: colors[i % 6], opacity: interpolate(t, [1.1, 1.8], [1, 0], CLAMP),
            transform: `rotate(${t * 400 + i * 47}deg) scaleX(${Math.cos(t * 8 + i)})`}} />
        );
      })}
    </>
  );
};

/** A band of light that crosses its parent once. The parent must clip it. */
export const Shine: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 45) return null;
  return (
    <div style={{position: 'absolute', top: '-20%', height: '140%', width: '35%', left: `${interpolate(frame, [at, at + 45], [-60, 140])}%`,
      transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'}} />
  );
};
