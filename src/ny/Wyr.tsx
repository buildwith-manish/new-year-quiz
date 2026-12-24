import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import episode from '../../episodes/new-year.json';
import {Background, FONT, FPS, Sfx, Title, YearFlip, findFile} from './theme';

const FLIP = 2 * FPS;
const HOOK = 5 * FPS;
const CARD = 3 * FPS;
const ROUND_SIZE = 15;
const TIMER = episode.timerSec * FPS;
const QUESTION = TIMER + episode.pickSec * FPS;
const OUTRO = 8 * FPS;
export const DURATION = FLIP + HOOK + 3 * CARD + episode.questions.length * QUESTION + OUTRO;
const BLUE = '#0A84FF';
const PINK = '#FF375F';

const Option: React.FC<{n: number; side: 'A' | 'B'; label: string}> = ({n, side, label}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - (side === 'B' ? 5 : 0), fps, config: {damping: 15}});
  const color = side === 'A' ? BLUE : PINK;
  const file = findFile(`newyear/${String(n).padStart(2, '0')}${side}`);
  return (
    <div style={{position: 'absolute', top: 210, left: side === 'A' ? 120 : 1360, width: 1080, height: 1090, borderRadius: 64,
      background: 'rgba(255,255,255,0.10)', border: `8px solid ${color}`, boxShadow: `0 30px 90px ${color}55`,
      transform: `translateY(${(1 - s) * 120}px)`, opacity: s, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT}}>
      {file ? (
        <Img src={staticFile(file)} style={{width: 860, height: 860, objectFit: 'cover', borderRadius: 48, marginTop: 40}} />
      ) : (
        <div style={{width: 860, height: 860, marginTop: 40, borderRadius: 48, background: `${color}33`, color: 'white', fontSize: 80, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{`${String(n).padStart(2, '0')}${side}.png`}</div>
      )}
      <div style={{color: 'white', fontSize: label.length > 17 ? 72 : 88, fontWeight: 700, marginTop: 36, textAlign: 'center'}}>{label}</div>
    </div>
  );
};

const Question: React.FC<{n: number; a: string; b: string}> = ({n, a, b}) => {
  const frame = useCurrentFrame();
  const left = Math.max(0, Math.ceil((TIMER - frame) / FPS));
  const progress = interpolate(frame, [0, TIMER], [1, 0], {extrapolateRight: 'clamp'});
  const voice = findFile(`voiceover/q${String(n).padStart(2, '0')}`);
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white'}}>
      <div style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center', fontSize: 80, fontWeight: 700}}>
        {n === episode.questions.length ? 'Midnight Question!' : 'Would You Rather?'}
      </div>
      <div style={{position: 'absolute', top: 70, left: 120, fontSize: 56, fontWeight: 600, opacity: 0.8}}>{`${n} / ${episode.questions.length}`}</div>
      <div style={{position: 'absolute', top: 75, right: 120, fontSize: 48, fontWeight: 600, opacity: 0.6}}>QUIZ MATRIX</div>
      <Option n={n} side="A" label={a} />
      <Option n={n} side="B" label={b} />
      <div style={{position: 'absolute', top: 680, left: 1190, width: 180, height: 180, borderRadius: 90, background: '#FFD60A', color: '#111',
        fontSize: frame < TIMER ? 100 : 52, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {frame < TIMER ? left : 'PICK!'}
      </div>
      <div style={{position: 'absolute', bottom: 60, left: 120, width: 2320, height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.15)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 12, background: '#FFD60A'}} />
      </div>
      <Sequence durationInFrames={FPS}><Sfx name="pop-1" /></Sequence>
      {[3, 2, 1].map((s) => (
        <Sequence key={s} from={TIMER - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>
      ))}
      <Sequence from={TIMER}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
      {voice ? <Sequence from={6}><Audio src={staticFile(voice)} /></Sequence> : null}
    </AbsoluteFill>
  );
};

export const NewYearVideo: React.FC = () => {
  let at = 0;
  const parts: React.ReactNode[] = [];
  const add = (key: string, length: number, node: React.ReactNode) => {
    parts.push(<Sequence key={key} from={at} durationInFrames={length}>{node}</Sequence>);
    at += length;
  };
  add('flip', FLIP, <YearFlip />);
  add('hook', HOOK, <><Title top="Play with your family!" main={episode.title} bottom={episode.subtitle} /><Sfx name="brand-chime-1" /></>);
  episode.rounds.forEach((round, r) => {
    add(`round${r}`, CARD, <><Title top={`Round ${r + 1}`} main={round} bottom="Pick before the timer ends" /><Sfx name="impact-soft-1" /></>);
    episode.questions.slice(r * ROUND_SIZE, (r + 1) * ROUND_SIZE).forEach((q) => add(`q${q.n}`, QUESTION, <Question n={q.n} a={q.a} b={q.b} />));
  });
  add('outro', OUTRO, <><Title top="Which choice was hardest?" main="Happy New Year 2027!" bottom="Comment your pick and subscribe" /><Sfx name="brand-chime-1" /></>);
  return (
    <AbsoluteFill>
      <Background />
      {parts}
    </AbsoluteFill>
  );
};

