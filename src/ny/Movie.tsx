import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import movies from '../../episodes/movies.json';
import {Background, Bursts, Confetti, FONT, FPS, GOLD, GoldWipe, NAVY, RED, RoundFireworks, Sfx, Shine, Title, WIPE, WIPE_COVER, YearFlip, findFile} from './theme';

const LEVELS = [{name: 'Easy', sec: 6}, {name: 'Medium', sec: 7}, {name: 'Hard', sec: 10}];
const REVEAL = 3 * FPS;
const FLIP = 2 * FPS;
const HOOK = 5 * FPS;
const CARD = 3 * FPS;
const OUTRO = 10 * FPS;
const TEASER = 3 * FPS;
const SCORE = 3 * FPS;
/** The clue set shown in the cold open (its answer is not revealed there). */
const TEASER_SET = 31;
/** Seconds after the start of a Hard question at which clues A, B and C flip over. */
const HARD_CLUES = [0, 3, 6];
export const DURATION = TEASER + FLIP + HOOK + OUTRO + 2 * SCORE + LEVELS.reduce((t, l) => t + CARD + 15 * (l.sec * FPS + REVEAL), 0);

const pad = (n: number) => String(n).padStart(2, '0');

/** One clue: a face-down card that flips over in 3D at `at`, then zooms slowly until `zoomEnd`. */
const ClueCard: React.FC<{id: string; index: number; at: number; zoomEnd: number; shineAt?: number}> = ({id, index, at, zoomEnd, shineAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const letter = 'ABC'[index];
  const file = findFile(`movie/${id}${letter}`);
  const turn = spring({frame: frame - at, fps, config: {damping: 14, mass: 0.7}});
  const zoom = interpolate(frame, [at, zoomEnd], [1, 1.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const face: React.CSSProperties = {position: 'absolute', inset: 0, borderRadius: 56, overflow: 'hidden', border: `8px solid ${GOLD}`,
    backfaceVisibility: 'hidden', background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center'};
  return (
    <div style={{position: 'absolute', top: 290, left: 140 + index * 770, width: 740, height: 740, transformStyle: 'preserve-3d',
      transform: `perspective(2400px) rotateY(${(1 - turn) * 180}deg)`}}>
      <div style={{...face, transform: 'rotateY(180deg)', background: 'linear-gradient(145deg, #26307a, #0b0e2a)', fontSize: 280, color: GOLD}}>?</div>
      <div style={{...face, fontSize: 70, boxShadow: `0 0 70px ${GOLD}55`}}>
        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${zoom})`}}>
          {file ? <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : `${id}${letter}.png`}
        </div>
        {shineAt === undefined ? null : <Shine at={shineAt + index * 6} />}
      </div>
      <Sequence from={at} durationInFrames={FPS}><Sfx name={`pop-${index + 1}`} volume={0.45} /></Sequence>
    </div>
  );
};

const Ring: React.FC<{timer: number}> = ({timer}) => {
  const frame = useCurrentFrame();
  const left = Math.max(0, timer - frame);
  const urgent = left <= 3 * FPS;
  const color = urgent ? RED : GOLD;
  // One beat per second: a quick swell that settles again.
  const beat = urgent ? Math.exp(-((frame - timer + 3 * FPS) % FPS) / 14) : 0;
  const c = 2 * Math.PI * 100;
  return (
    <div style={{position: 'absolute', left: 1160, top: 1100, width: 240, height: 240, transform: `scale(${1 + 0.14 * beat})`}}>
      <svg width={240} height={240} viewBox="0 0 240 240" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${18 + 30 * beat}px ${color})`}}>
        <circle cx={120} cy={120} r={100} fill={NAVY} stroke="rgba(255,255,255,0.15)" strokeWidth={22} />
        <circle cx={120} cy={120} r={100} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - left / timer)} transform="rotate(-90 120 120)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, color: urgent ? RED : 'white'}}>
        {Math.ceil(left / FPS)}
      </div>
    </div>
  );
};

const Question: React.FC<{n: number; sec: number; hard: boolean}> = ({n, sec, hard}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timer = sec * FPS;
  const id = pad(n);
  const answer = spring({frame: frame - timer, fps, config: {damping: 12}});
  const punch = spring({frame: frame - timer, fps, config: {damping: 11, mass: 0.6}});
  const voice = findFile(`voiceover/q${id}`);
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white', fontWeight: 700}}>
      <div style={{position: 'absolute', top: 100, width: '100%', textAlign: 'center', fontSize: 90}}>Guess the Movie</div>
      <div style={{position: 'absolute', top: 120, left: 140, fontSize: 56, opacity: 0.8}}>{`${n} / 45`}</div>
      <div style={{position: 'absolute', top: 122, right: 140, fontSize: 52, color: GOLD}}>NEW YEAR 2027</div>
      <AbsoluteFill style={{transform: `scale(${1 + 0.035 * punch})`}}>
        {[0, 1, 2].map((i) => (
          <ClueCard key={i} id={id} index={i} at={hard ? HARD_CLUES[i] * FPS : i * 18} zoomEnd={timer} shineAt={timer} />
        ))}
        <Confetti at={timer} x={1280} y={1180} />
        {frame < timer ? (
          <Ring timer={timer} />
        ) : (
          <div style={{position: 'absolute', top: 1125, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <div style={{position: 'relative', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: movies[n - 1].length > 30 ? 76 : 100, lineHeight: '130px',
              background: GOLD, color: '#111', borderRadius: 100, padding: '20px 80px', transform: `scale(${answer})`, boxShadow: `0 0 80px ${GOLD}88`}}>
              {movies[n - 1]}
              <Shine at={timer + 18} />
            </div>
          </div>
        )}
      </AbsoluteFill>
      {[3, 2, 1].map((s) => <Sequence key={s} from={timer - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>)}
      <Sequence from={timer}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
      {voice ? <Sequence from={timer}><Audio src={staticFile(voice)} /></Sequence> : null}
    </AbsoluteFill>
  );
};

/** Cold open: one clue set and a challenge, no answer. */
const Teaser: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 45, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white', fontWeight: 700}}>
      {[0, 1, 2].map((i) => <ClueCard key={i} id={pad(TEASER_SET)} index={i} at={i * 12} zoomEnd={TEASER} shineAt={90} />)}
      <div style={{position: 'absolute', top: 1110, width: '100%', textAlign: 'center', fontSize: 130, color: GOLD,
        textShadow: `0 0 50px ${GOLD}88`, opacity: s, transform: `scale(${0.8 + 0.2 * s})`}}>Can you guess it?</div>
    </AbsoluteFill>
  );
};

export const MovieQuiz: React.FC = () => {
  let at = 0;
  const parts: React.ReactNode[] = [];
  const wipes: number[] = [];
  const add = (key: string, length: number, node: React.ReactNode) => {
    parts.push(<Sequence key={key} from={at} durationInFrames={length}>{node}</Sequence>);
    at += length;
  };
  add('teaser', TEASER, <Teaser />);
  add('flip', FLIP, <YearFlip />);
  add('hook', HOOK, <><Title top="New Year Edition" main="Guess the Movie" bottom="3 pictures. 45 movies. How many can you get?" /><Sfx name="impact-soft-1" /></>);
  LEVELS.forEach((level, r) => {
    add(level.name, CARD, <>{r > 0 ? <RoundFireworks /> : null}<Title top={`Round ${r + 1}`} main={level.name} bottom={`${level.sec} seconds each`} /><Sfx name="impact-soft-1" /></>);
    for (let i = 0; i < 15; i++) {
      const n = r * 15 + i + 1;
      // Gold wipe into every question except the first of a round, which follows the round card.
      if (i > 0) wipes.push(at);
      add(`q${n}`, level.sec * FPS + REVEAL, <Question n={n} sec={level.sec} hard={level.name === 'Hard'} />);
    }
    if (r < 2) {
      const done = (r + 1) * 15;
      wipes.push(at);
      add(`score${done}`, SCORE, <><Title top="Score check" main={`How many out of ${done}?`} bottom="Keep counting!" /><Sfx name="brand-chime-2" /></>);
    }
  });
  wipes.push(at);
  add('outro', OUTRO, (
    <>
      <Bursts count={40} every={13} radius={560} seed="finale" />
      <Title top="What's your score?" main="Happy New Year 2027!" bottom="Comment it and subscribe" />
      <Sfx name="brand-chime-1" />
      {[60, 150, 240, 330, 420].map((f, i) => <Sequence key={f} from={f}><Sfx name={`impact-soft-${(i % 3) + 1}`} volume={0.4} /></Sequence>)}
    </>
  ));
  return (
    <AbsoluteFill>
      <Background />
      {parts}
      {wipes.map((cut) => <Sequence key={`wipe${cut}`} from={cut - WIPE_COVER} durationInFrames={WIPE}><GoldWipe /></Sequence>)}
    </AbsoluteFill>
  );
};
