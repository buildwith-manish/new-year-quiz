/** Bonus round: five different text-only mini games, so there are no pictures to make. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import movies from '../../episodes/movies.json';
import {C, DISPLAY, FPS, GLASS, SHADOW} from './theme';

export const BONUS = [
  {name: 'Letter Drop', ask: 'A boy, a guitar and the Land of the Dead', answer: 'Coco'},
  {name: 'Real or Fake?', ask: 'Is this a real movie?', answer: 'REAL! It came out in 2009'},
  {name: 'Finish the Title', ask: 'Say the missing word', answer: 'How to Train Your Dragon'},
  {name: 'Unscramble', ask: 'Fix the letters to find the movie', answer: 'Aladdin'},
  {name: 'Your 2027 Movie', ask: 'Pause now. What you land on is your movie for 2027!', answer: 'Comment your movie!'},
];

const row: React.CSSProperties = {position: 'absolute', width: '100%', display: 'flex', justifyContent: 'center'};

const Tiles: React.FC<{letters: string; top: number; show?: (i: number) => boolean; color?: string}> = ({letters, top, show = () => true, color = 'white'}) => (
  <div style={{...row, top, gap: 36}}>
    {letters.split('').map((l, i) => (
      <div key={i} style={{...GLASS, width: 240, height: 290, borderRadius: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: DISPLAY, fontSize: 180, color}}>{show(i) ? l : ''}</div>
    ))}
  </div>
);

const Big: React.FC<{top: number; size?: number; children: React.ReactNode}> = ({top, size = 150, children}) => (
  <div style={{...row, top, textAlign: 'center', fontFamily: DISPLAY, fontSize: size}}>{children}</div>
);

/** `start` is the frame the countdown begins; hints are timed from there. */
export const BonusBody: React.FC<{i: number; start: number; timer: number}> = ({i, start, timer}) => {
  const frame = useCurrentFrame();
  const done = frame >= start + timer;
  const sec = Math.max(0, frame - start) / FPS;
  return (
    <>
      <Big top={330} size={130}><span style={{color: C.yellow}}>{BONUS[i].name}</span></Big>
      <Big top={520} size={72}>{BONUS[i].ask}</Big>
      {/* Letters drop in at 3s, 6s and 8s: C, then the second C, then the first O. */}
      {i === 0 ? <Tiles letters="COCO" top={710} show={(k) => done || sec >= [3, 8, 6, 99][k]} /> : null}
      {i === 1 ? <Big top={750}>Cloudy with a Chance of Meatballs</Big> : null}
      {i === 2 ? <Big top={750} size={170}>{`How to Train Your ${done ? 'Dragon' : '______'}`}</Big> : null}
      {/* The first letter locks in halfway as a hint. */}
      {i === 3 ? <Tiles letters={done ? 'ALADDIN' : sec >= 5 ? 'ANIDLDA' : 'DNIALDA'} top={710} color={done ? C.green : 'white'} /> : null}
      {/* Keeps shuffling through the reveal, so a pause at any moment gives a movie. */}
      {i === 4 ? (
        <div style={{...row, top: 700}}>
          <div style={{width: 1900, height: 320, borderRadius: 80, background: C.blue, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: DISPLAY, fontSize: 100, textAlign: 'center'}}>{movies[(Math.floor(frame / 4) * 7) % 45]}</div>
        </div>
      ) : null}
    </>
  );
};
