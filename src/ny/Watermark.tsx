import React from 'react';
import {loadFont} from '@remotion/fonts';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from './theme';

// Channel watermark, copied from christmas-word-quiz (QuizMatrixBadge + badgeMotion).
for (const weight of ['500', '600']) {
  loadFont({family: 'Watermark', weight, url: staticFile(`kit/fonts/inter-latin-${weight}-normal.woff2`)});
}

/** The source is laid out on 1280x720; this video is 2560x1440. */
const r = (n: number) => n * 2;
const clamp01 = (k: number) => Math.min(1, Math.max(0, k));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
const spring = (t: number, response: number) => {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / response;
  return 1 - (1 + w * t) * Math.exp(-w * t);
};

/** Top right. The bulb appears alone, then each word slides out of it. Fades out before `until` (frames). */
export const Watermark: React.FC<{since: number; until: number}> = ({since, until}) => {
  const frame = useCurrentFrame();
  const fade = clamp01((until - frame) / FPS / 0.4);
  if (frame < since || fade <= 0) return null;
  const t = (frame - since) / FPS;
  const h = r(45);
  const size = h * 1.1;
  const inset = 0.03 * size;
  const logo = t - 0.2;
  const word = (text: string, i: number, fontWeight: number, color: string) => {
    const e = t - (0.9 + i * 0.13);
    return (
      <span style={{display: 'block', fontWeight, color, opacity: easeOut(clamp01(e / 0.62) * 1.6), transform: `translateX(${-(1 - spring(e, 0.62)) * r(12)}px)`}}>{text}</span>
    );
  };
  return (
    <div style={{position: 'absolute', zIndex: 50, right: r(64), top: r(62), opacity: fade * 0.92, height: h, display: 'flex', alignItems: 'center', gap: h * 0.14,
      fontFamily: 'Watermark, system-ui, sans-serif', fontSize: h * 0.32, lineHeight: 1.12, letterSpacing: '0.18em', whiteSpace: 'pre', pointerEvents: 'none'}}>
      <div style={{position: 'relative', width: size, height: size, margin: `${-size * 0.14}px 0`, flex: 'none',
        opacity: easeOut(clamp01(logo / 0.5) * 2.2), transform: `scale(${0.82 + 0.18 * spring(logo, 0.5)})`}}>
        <div style={{position: 'absolute', inset, borderRadius: '50%', boxSizing: 'border-box',
          background: 'radial-gradient(circle at 30% 24%, rgba(255,255,255,0.30), rgba(255,255,255,0.11) 55%, rgba(255,255,255,0.05))',
          boxShadow: `inset 0 ${r(2)}px ${r(1.5)}px rgba(255,255,255,0.40), inset 0 ${-r(4)}px ${r(10)}px rgba(255,255,255,0.05)`}} />
        <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', inset: 0, width: size, height: size}} />
      </div>
      <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {word('QUIZ', 0, 600, 'rgba(255,255,255,0.92)')}
        {word('MATRIX', 1, 500, 'rgba(255,255,255,0.60)')}
      </div>
    </div>
  );
};
