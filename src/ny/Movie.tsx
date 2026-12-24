import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import movies from '../../episodes/movies.json';
import {Background, FONT, FPS, GOLD, Sfx, Title, YearFlip, findFile} from './theme';

const LEVELS = [{name: 'Easy', sec: 6}, {name: 'Medium', sec: 7}, {name: 'Hard', sec: 10}];
const REVEAL = 3 * FPS;
const FLIP = 2 * FPS;
const HOOK = 5 * FPS;
const CARD = 3 * FPS;
const OUTRO = 8 * FPS;
export const DURATION = FLIP + HOOK + OUTRO + LEVELS.reduce((t, l) => t + CARD + 15 * (l.sec * FPS + REVEAL), 0);

const Question: React.FC<{n: number; sec: number}> = ({n, sec}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timer = sec * FPS;
  const id = String(n).padStart(2, '0');
  const answer = spring({frame: frame - timer, fps, config: {damping: 12}});
  const voice = findFile(`voiceover/q${id}`);
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white', fontWeight: 700}}>
      <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontSize: 90}}>Guess the Movie</div>
      <div style={{position: 'absolute', top: 105, left: 120, fontSize: 56, opacity: 0.8}}>{`${n} / 45`}</div>
      <div style={{position: 'absolute', top: 105, right: 120, fontSize: 52, color: GOLD}}>NEW YEAR 2027</div>
      {['A', 'B', 'C'].map((letter, i) => {
        const s = spring({frame: frame - i * 8, fps, config: {damping: 15}});
        const file = findFile(`movie/${id}${letter}`);
        return (
          <div key={letter} style={{position: 'absolute', top: 320, left: 100 + i * 800, width: 760, height: 760, borderRadius: 56, overflow: 'hidden',
            border: `8px solid ${GOLD}`, boxShadow: `0 0 70px ${GOLD}55`, background: 'rgba(255,255,255,0.1)', opacity: s, transform: `scale(${0.7 + 0.3 * s})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70}}>
            {file ? <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : `${id}${letter}.png`}
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center'}}>
        {frame < timer ? (
          <div style={{fontSize: 120, color: GOLD}}>{Math.ceil((timer - frame) / FPS)}</div>
        ) : (
          <div style={{fontSize: movies[n - 1].length > 30 ? 70 : 100, background: GOLD, color: '#111', borderRadius: 80, padding: '20px 80px', transform: `scale(${answer})`}}>{movies[n - 1]}</div>
        )}
      </div>
      <div style={{position: 'absolute', bottom: 50, left: 120, width: 2320, height: 22, background: 'rgba(255,255,255,0.15)', borderRadius: 11}}>
        <div style={{width: `${interpolate(frame, [0, timer], [100, 0], {extrapolateRight: 'clamp'})}%`, height: '100%', background: GOLD, borderRadius: 11}} />
      </div>
      <Sequence durationInFrames={FPS}><Sfx name="pop-1" /></Sequence>
      {[3, 2, 1].map((s) => <Sequence key={s} from={timer - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>)}
      <Sequence from={timer}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
      {voice ? <Sequence from={timer}><Audio src={staticFile(voice)} /></Sequence> : null}
    </AbsoluteFill>
  );
};

export const MovieQuiz: React.FC = () => {
  let at = 0;
  const parts: React.ReactNode[] = [];
  const add = (key: string, length: number, node: React.ReactNode) => {
    parts.push(<Sequence key={key} from={at} durationInFrames={length}>{node}</Sequence>);
    at += length;
  };
  add('flip', FLIP, <YearFlip />);
  add('hook', HOOK, <><Title top="New Year Edition" main="Guess the Movie" bottom="3 pictures. 45 movies. How many can you get?" /><Sfx name="impact-soft-1" /></>);
  LEVELS.forEach((level, r) => {
    add(level.name, CARD, <><Title top={`Round ${r + 1}`} main={level.name} bottom={`${level.sec} seconds each`} /><Sfx name="impact-soft-1" /></>);
    for (let i = 0; i < 15; i++) {
      const n = r * 15 + i + 1;
      add(`q${n}`, level.sec * FPS + REVEAL, <Question n={n} sec={level.sec} />);
    }
  });
  add('outro', OUTRO, <><Title top="What's your score?" main="Happy New Year 2027!" bottom="Comment it and subscribe" /><Sfx name="brand-chime-1" /></>);
  return <AbsoluteFill><Background />{parts}</AbsoluteFill>;
};
