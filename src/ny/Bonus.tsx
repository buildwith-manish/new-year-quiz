import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Confetti, FONT, FPS, GLASS, GOLD, Sfx, Title, findFile, leaving, pop} from './theme';
import {Voice, holdFor} from './voice';

// Five bonus rounds after question 45. Zoom In and Shadow Guess need pictures in public/bonus/
// (a missing picture just skips that puzzle). The other three rounds need no new pictures.
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CARD = 3 * FPS;
const GUESS = 6 * FPS;
const SHOW = 4 * FPS; // memory round: time to look before one picture vanishes
const LENGTH = GUESS + 2 * FPS;
const answerLength = (id: string) => holdFor(LENGTH, GUESS + 9, `${id}_reveal`);
const pic = (id: string) => staticFile(findFile(`newyear/${id}`) ?? `newyear/${id}.png`);

const Tile: React.FC<{src: string; size: number; style?: React.CSSProperties; img?: React.CSSProperties}> = ({src, size, style, img}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.12, overflow: 'hidden', background: 'white', boxShadow: '0 30px 70px rgba(0,0,0,0.4)', ...style}}>
    <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', ...img}} />
  </div>
);
const Centre: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', top: 290, left: 0, width: '100%', height: 1040, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
);

/** Shared frame: question pill with countdown, then the answer at zero. */
const Stage: React.FC<{title: string; answer: string; start?: number; length: number; children: React.ReactNode}> = ({title, answer, start = 0, length, children}) => {
  const frame = useCurrentFrame();
  const reveal = start + GUESS;
  const done = frame >= reveal;
  const left = frame < start ? null : Math.max(0, Math.ceil((reveal - frame) / FPS));
  const out = leaving(frame, length);
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white', opacity: 1 - out, transform: `scale(${1 - out * 0.05})`}}>
      <Sequence from={reveal}><Confetti x={1280} y={1420} seed={title + answer} /></Sequence>
      {children}
      <div style={{position: 'absolute', top: 60, left: '50%', transform: `translateX(-50%) scale(${pop(frame)})`, height: 168, borderRadius: 84, background: '#000',
        display: 'flex', alignItems: 'center', gap: 60, padding: '0 70px', whiteSpace: 'nowrap', fontSize: 70, fontWeight: 700}}>
        <span style={{color: done ? GOLD : 'white'}}>{done ? answer : title}</span>
        {left === null || done ? null : <span style={{color: left <= 3 ? '#FF453A' : '#30D158', width: 50, textAlign: 'center'}}>{left}</span>}
      </div>
      {[3, 2, 1].map((s) => <Sequence key={s} from={reveal - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>)}
      <Sequence from={reveal}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

const Zoom: React.FC<{file: string; answer: string; length: number}> = ({file, answer, length}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, GUESS - FPS, GUESS, GUESS + 30], [7, 4, 3.6, 1], CLAMP);
  return (
    <Stage title="What is this?" answer={answer} length={length}>
      <Centre><Tile src={staticFile(file)} size={1040} img={{transform: `scale(${scale})`}} /></Centre>
    </Stage>
  );
};

const Shadow: React.FC<{file: string; answer: string; length: number}> = ({file, answer, length}) => {
  const t = interpolate(useCurrentFrame(), [GUESS, GUESS + 24], [0, 1], CLAMP);
  return (
    <Stage title="Whose shadow is this?" answer={answer} length={length}>
      <Centre>
        <div style={{position: 'relative'}}>
          {/* Anything that is not pure white turns black, so the picture needs a white background. */}
          <Tile src={staticFile(file)} size={1040} img={{filter: 'grayscale(1) brightness(0.55) contrast(30)'}} />
          <Tile src={staticFile(file)} size={1040} style={{position: 'absolute', top: 0, opacity: t}} />
        </div>
      </Centre>
    </Stage>
  );
};

/** Twelve copies of one picture; one is mirrored. */
const OddOne: React.FC<{id: string; at: number; length: number}> = ({id, at, length}) => {
  const frame = useCurrentFrame();
  const done = frame >= GUESS;
  return (
    <Stage title="Find the odd one out" answer={`Row ${Math.floor(at / 4) + 1}, picture ${(at % 4) + 1}`} length={length}>
      <Centre>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 320px)', gap: 36}}>
          {Array.from({length: 12}, (_, i) => (
            <Tile key={i} src={pic(id)} size={320} img={i === at ? {transform: 'scaleX(-1)'} : undefined}
              style={{transform: `scale(${pop(frame - i * 2) * (done && i === at ? 1.1 : 1)})`, opacity: done && i !== at ? 0.3 : 1,
                outline: done && i === at ? `14px solid ${GOLD}` : 'none'}} />
          ))}
        </div>
      </Centre>
    </Stage>
  );
};

const Memory: React.FC<{ids: string[]; gone: number; answer: string; length: number}> = ({ids, gone, answer, length}) => {
  const frame = useCurrentFrame();
  const hidden = frame >= SHOW && frame < SHOW + GUESS;
  return (
    <Stage title={frame < SHOW ? 'Remember these!' : 'Which one vanished?'} answer={answer} start={SHOW} length={length}>
      <Centre>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 460px)', gap: 60}}>
          {ids.map((id, i) => (hidden && i === gone ? (
            <div key={id} style={{...GLASS, width: 460, height: 460, borderRadius: 55, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 220, fontWeight: 700}}>?</div>
          ) : (
            <Tile key={id} src={pic(id)} size={460} style={{transform: `scale(${pop(frame - i * 4)})`, outline: frame >= SHOW + GUESS && i === gone ? `14px solid ${GOLD}` : 'none'}} />
          )))}
        </div>
      </Centre>
    </Stage>
  );
};

const TrueFalse: React.FC<{text: string; truth: boolean; length: number}> = ({text, truth, length}) => {
  const frame = useCurrentFrame();
  const done = frame >= GUESS;
  return (
    <Stage title="True or false?" answer={truth ? 'It’s true!' : 'It’s false!'} length={length}>
      <div style={{...GLASS, position: 'absolute', left: 280, top: 330, width: 2000, height: 560, borderRadius: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', fontSize: 120, lineHeight: 1.2, fontWeight: 700, transform: `scale(${pop(frame - 4)})`}}>
        <div style={{padding: '0 120px'}}>{text}</div>
      </div>
      {[true, false].map((v) => (
        <div key={String(v)} style={{position: 'absolute', top: 990, left: v ? 280 : 1320, width: 960, height: 300, borderRadius: 150, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 130, fontWeight: 700, background: v ? '#30D158' : '#FF453A', opacity: done && v !== truth ? 0.2 : 1, transform: `scale(${done && v === truth ? 1.06 : 1})`}}>
          {v ? 'True' : 'False'}
        </div>
      ))}
    </Stage>
  );
};

type Item = {length: number; node: React.ReactNode};

/** One puzzle with its spoken lines. `n` is the round number and `i` the puzzle's index, matching the clip ids. */
const puzzle = (n: number, i: number, view: (length: number) => React.ReactNode, show = 0): Item => {
  const id = `b${n}_${i + 1}`;
  const length = show + answerLength(id);
  return {length, node: (
    <>
      {view(length)}
      <Voice id={`${id}_read`} at={12} />
      {show ? <Voice id={`${id}_ask`} at={show + 6} /> : null}
      <Voice id={`${id}_reveal`} at={show + GUESS + 9} />
    </>
  )};
};

const pictures = (n: number, kind: string, answers: string[], View: React.FC<{file: string; answer: string; length: number}>) =>
  answers.flatMap((answer, i) => {
    const file = findFile(`bonus/${kind}${i + 1}`);
    return file ? [puzzle(n, i, (length) => <View file={file} answer={answer} length={length} />)] : [];
  });

const ROUNDS = [
  {name: 'Zoom In', hint: 'Guess before it zooms out', items: pictures(1, 'zoom', ['A pineapple', 'A pinecone', 'A strawberry'], Zoom)},
  {name: 'Shadow Guess', hint: 'Name the shape', items: pictures(2, 'shadow', ['A giraffe', 'A bicycle', 'A teapot'], Shadow)},
  {name: 'Odd One Out', hint: 'One picture faces the other way', items: ([['31B', 6], ['30A', 9], ['23A', 3]] as const).map(([id, at], i) => puzzle(3, i, (length) => <OddOne id={id} at={at} length={length} />))},
  {name: 'Memory Flash', hint: 'Look closely, then one disappears', items: [
    {ids: ['19A', '02A', '12A', '42B', '10A', '29A'], gone: 3, answer: 'The baby dragon'},
    {ids: ['06B', '19B', '41A', '18A', '08A', '23A'], gone: 1, answer: 'The kitten'},
    {ids: ['17B', '42A', '07B', '33B', '26B', '03A'], gone: 4, answer: 'The snowy cabin'},
  ].map((m, i) => puzzle(4, i, (length) => <Memory {...m} length={length} />, SHOW))},
  {name: 'True or False', hint: 'New Year edition', items: [
    {text: 'The first Times Square New Year’s ball drop was in 1907.', truth: true},
    {text: 'In Japan, temple bells ring 12 times to welcome the New Year.', truth: false},
    {text: 'In Spain, people eat 12 grapes at midnight.', truth: true},
  ].map((q, i) => puzzle(5, i, (length) => <TrueFalse {...q} length={length} />))},
].filter((r) => r.items.length > 0);

export const BONUS = ROUNDS.flatMap((round, r) => [
  {key: `bonus${r}`, length: holdFor(CARD, 12, `b${r + 1}_card`), node: (
    <><Sfx name="whoosh-fast-1" /><Title top={`Bonus round ${r + 1}`} main={round.name} bottom={round.hint} accent={GOLD} length={holdFor(CARD, 12, `b${r + 1}_card`)} /><Voice id={`b${r + 1}_card`} at={12} /><Sfx name="impact-soft-1" /></>
  )},
  ...round.items.map((item, i) => ({key: `bonus${r}-${i}`, ...item})),
]);
export const BONUS_LENGTH = BONUS.reduce((sum, b) => sum + b.length, 0);
