import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import episode from '../../episodes/new-year.json';
import {ACCENTS, Background, Confetti, FONT, FPS, Firework, GLASS, GOLD, PALETTES, Sfx, Title, YearFlip, findFile, leaving, pop} from './theme';
import {BONUS, BONUS_LENGTH} from './Bonus';
import {Voice, holdFor} from './voice';
import {Ending, Music} from './music';
import {Watermark} from './Watermark';

const TEASER = 3 * FPS;
const FLIP = 2 * FPS;
const HOOK = 2 * FPS; // teaser + flip + hook = 7 s, so every question starts on the same frame as before
const CARD = 3 * FPS;
const ROUND_SIZE = 15;
const TIMER = episode.timerSec * FPS;
const QUESTION = TIMER + episode.pickSec * FPS;
const OUTRO = 8 * FPS;
const clip = (n: number) => `q${String(n).padStart(2, '0')}`;
const questionLength = (n: number) => holdFor(QUESTION, TIMER + 9, `${clip(n)}_reveal`);
const cardLength = (r: number) => holdFor(CARD, 12, `r${r + 1}_card`);
export const DURATION = TEASER + FLIP + HOOK + episode.rounds.reduce((sum, _, r) => sum + cardLength(r), 0)
  + episode.questions.reduce((sum, q) => sum + questionLength(q.n), 0) + BONUS_LENGTH + OUTRO;
const TEASER_N = 42; // Robot Helper vs Pet Dragon
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const paletteFor = (n: number) => PALETTES[(n - 1) % PALETTES.length];

/** How lit a card is (0 to 1). The light swaps sides, twice as fast in the last 3 s, then both light up at zero. */
const spotlight = (frame: number, side: 'A' | 'B') => {
  if (frame >= TIMER) return 1;
  const slow = TIMER - 3 * FPS;
  const beat = Math.min(frame, slow) / (0.75 * FPS) + Math.max(0, frame - slow) / (0.375 * FPS);
  const a = 0.5 + 0.5 * Math.max(-1, Math.min(1, 3 * Math.cos(Math.PI * beat)));
  const lit = side === 'A' ? a : 1 - a;
  return interpolate(frame, [30, 54], [0.75, lit], CLAMP);
};

/** A full-bleed widget card. With no image yet, the choice itself fills the card. */
const Option: React.FC<{n: number; side: 'A' | 'B'; label: string; lit: number; length: number}> = ({n, side, label, lit, length}) => {
  const frame = useCurrentFrame();
  const left = side === 'A';
  const enter = pop(frame - (left ? 0 : 5));
  const out = leaving(frame, length);
  const file = findFile(`newyear/${String(n).padStart(2, '0')}${side}`);
  const [from, to] = paletteFor(n).slice(left ? 0 : 2);
  const longest = Math.max(...label.split(' ').map((w) => w.length));
  const sheen = interpolate(frame, [10, 70], [-60, 160], CLAMP);
  return (
    <div style={{position: 'absolute', top: 280, left: left ? 100 : 1310, width: 1150, height: 1050, borderRadius: 112, overflow: 'hidden',
      background: `radial-gradient(120% 90% at ${left ? 15 : 85}% 0%, ${from}, ${to} 85%)`, opacity: Math.min(1, enter) * (1 - out),
      boxShadow: `0 ${30 + 30 * lit}px ${60 + 80 * lit}px ${to}${lit > 0.5 ? '99' : '33'}, 0 0 0 ${8 * lit}px rgba(255,255,255,0.85)`,
      transform: `translate(${(left ? -1 : 1) * ((1 - enter) * 420 + out * 220)}px, ${-18 * lit}px) rotate(${(left ? -1 : 1) * (1 - enter) * 4}deg) scale(${(0.97 + 0.03 * lit) * (1 - out * 0.1)})`,
      filter: `brightness(${0.76 + 0.24 * lit}) saturate(${0.82 + 0.18 * lit})${out > 0 ? ` blur(${out * 20}px)` : ''}`}}>
      {file ? (
        <>
          <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + (Math.min(frame, TIMER) / TIMER) * 0.07})`}} />
          <AbsoluteFill style={{background: 'linear-gradient(transparent 62%, rgba(0,0,0,0.4))'}} />
          <div style={{...GLASS, background: 'rgba(18,16,34,0.42)', position: 'absolute', left: 36, right: 36, bottom: 36, borderRadius: 76,
            padding: '44px 40px', textAlign: 'center', fontSize: label.length > 17 ? 84 : 100, fontWeight: 700, letterSpacing: '-0.02em'}}>{label}</div>
        </>
      ) : (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 120px', boxSizing: 'border-box', fontSize: Math.min(180, Math.floor(1650 / longest)), lineHeight: 1.06,
          fontWeight: 700, letterSpacing: '-0.035em', textShadow: '0 10px 40px rgba(0,0,0,0.22)', textWrap: 'balance'}}>
          <div style={{transform: `scale(${0.9 + 0.1 * pop(frame - 9)})`}}>{label}</div>
        </AbsoluteFill>
      )}
      {/* A single pass of light as the card lands. */}
      <AbsoluteFill style={{background: `linear-gradient(115deg, transparent ${sheen - 25}%, rgba(255,255,255,0.22) ${sheen}%, transparent ${sheen + 25}%)`}} />
      <AbsoluteFill style={{borderRadius: 112, boxShadow: 'inset 0 4px 2px rgba(255,255,255,0.45), inset 0 0 0 3px rgba(255,255,255,0.16)'}} />
      <div style={{...GLASS, position: 'absolute', top: 44, left: 44, width: 116, height: 116, borderRadius: 58, fontSize: 60, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{side}</div>
    </div>
  );
};

const OrBadge: React.FC<{length: number}> = ({length}) => {
  const frame = useCurrentFrame();
  const ripple = interpolate(frame, [TIMER, TIMER + 40], [0, 1], CLAMP);
  return (
    <div style={{position: 'absolute', top: 705, left: 1180, width: 200, height: 200, borderRadius: 100, background: 'rgba(255,255,255,0.96)', color: '#1C1C1E',
      boxShadow: `0 24px 70px rgba(0,0,0,0.45), 0 0 0 ${18 + ripple * 130}px rgba(255,255,255,${0.2 * (1 - ripple)})`,
      transform: `scale(${pop(frame - 16) * (1 - leaving(frame, length))})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 700}}>or</div>
  );
};

/** A Dynamic Island: drops in as a small pill, opens to show the count and countdown, then widens to say pick now. */
const Island: React.FC<{n: number; title: string; finale: boolean; length: number}> = ({n, title, finale, length}) => {
  const frame = useCurrentFrame();
  const done = frame >= TIMER;
  const left = Math.max(0, Math.ceil((TIMER - frame) / FPS));
  const urgent = !done && left <= 3;
  const grow = pop(frame - 8);
  const open = pop(frame - TIMER);
  const out = leaving(frame, length);
  const beat = urgent ? 1 + 0.14 * Math.exp(-((frame % FPS) / 12)) : 1;
  const color = urgent ? '#FF453A' : done || finale ? GOLD : '#30D158';
  const around = 2 * Math.PI * 62;
  const width = interpolate(grow, [0, 1], [420, 1240]) + open * (finale ? 320 : 140) - out * 800;
  const content = interpolate(frame, [16, 32], [0, 1], CLAMP) * (1 - out);
  const swap = done ? pop(frame - TIMER) : 1;
  return (
    <>
      <div style={{position: 'absolute', top: 60, left: 1280 - width / 2, width, height: 168, borderRadius: 84, background: '#000', overflow: 'hidden',
        boxShadow: `0 24px 60px rgba(0,0,0,0.4), inset 0 0 0 2px rgba(255,255,255,0.1), 0 0 ${done ? 90 : 0}px ${GOLD}88`, opacity: 1 - out}}>
        <div style={{position: 'absolute', inset: 0, opacity: content, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 0 70px'}}>
          <div style={{width: 210, fontSize: 52, fontWeight: 600, color: '#8E8E93', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{n} of {episode.questions.length}</div>
          <div style={{fontSize: 70, fontWeight: 700, whiteSpace: 'nowrap', color: done ? GOLD : 'white', transform: `scale(${0.8 + 0.2 * swap})`, opacity: Math.min(1, swap)}}>
            {done ? (finale ? 'Happy New Year 2027!' : 'Pick now!') : title}
          </div>
          <div style={{width: 210, display: 'flex', justifyContent: 'flex-end'}}>
            <div style={{position: 'relative', width: 140, height: 140, transform: `scale(${beat})`}}>
              <svg width={140} height={140}>
                <circle cx={70} cy={70} r={62} fill="none" stroke={`${color}33`} strokeWidth={14} />
                <circle cx={70} cy={70} r={62} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" transform="rotate(-90 70 70)"
                  strokeDasharray={around} strokeDashoffset={done ? 0 : around * (frame / TIMER)} />
              </svg>
              <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums'}}>{left}</AbsoluteFill>
            </div>
          </div>
        </div>
      </div>
      {/* Progress in three parts, one per round. */}
      <div style={{position: 'absolute', top: 1386, left: 880, width: 800, display: 'flex', gap: 18}}>
        {episode.rounds.map((round, i) => {
          const fill = Math.min(1, Math.max(0, (n - 1 + interpolate(frame, [0, TIMER], [0, 1], CLAMP) - i * ROUND_SIZE) / ROUND_SIZE));
          return (
            <div key={round} style={{flex: 1, height: 14, borderRadius: 7, overflow: 'hidden', background: 'rgba(255,255,255,0.18)'}}>
              <div style={{width: `${fill * 100}%`, height: '100%', background: 'white'}} />
            </div>
          );
        })}
      </div>
    </>
  );
};

// Positions are in the open space above and beside the smaller finale cards.
const BURSTS = [[330, 270], [2230, 270], [110, 700], [2450, 700], [900, 250], [1660, 250], [1280, 400], [160, 1150], [2400, 1150], [1280, 1150]];
const FinaleFireworks: React.FC = () => (
  <>
    {BURSTS.map(([x, y], i) => (
      <Firework key={i} x={x} y={y} at={TIMER + (i % 5) * 9} color={[GOLD, ...ACCENTS, '#FFFFFF'][i % 5]} size={420} />
    ))}
    {BURSTS.slice(0, 6).map(([x, y], i) => (
      <Firework key={`late${i}`} x={x} y={y} at={TIMER + 45 + i * 4} color={[...ACCENTS, GOLD][i % 4]} size={320} />
    ))}
  </>
);

const Teaser: React.FC = () => {
  const q = episode.questions[TEASER_N - 1];
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white'}}>
      <div style={{position: 'absolute', top: 80, width: '100%', textAlign: 'center', fontSize: 110, fontWeight: 700, letterSpacing: '-0.025em'}}>Which would you pick?</div>
      <Option n={q.n} side="A" label={q.a} lit={1} length={TEASER} />
      <Option n={q.n} side="B" label={q.b} lit={1} length={TEASER} />
      <OrBadge length={TEASER} />
    </AbsoluteFill>
  );
};

const Question: React.FC<{n: number; a: string; b: string; length: number}> = ({n, a, b, length}) => {
  const frame = useCurrentFrame();
  const finale = n === episode.questions.length;
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white'}}>
      {/* Effects are drawn first, so the cards and text always sit on top of them. */}
      <Sequence from={TIMER}>
        <Confetti x={1280} y={1420} seed={`m${n}`} />
        <Confetti x={60} y={1300} seed={`l${n}`} count={45} />
        <Confetti x={2500} y={1300} seed={`r${n}`} count={45} />
      </Sequence>
      {finale ? <FinaleFireworks /> : null}
      <Option n={n} side="A" label={a} lit={spotlight(frame, 'A')} length={length} />
      <Option n={n} side="B" label={b} lit={spotlight(frame, 'B')} length={length} />
      <OrBadge length={length} />
      <Island n={n} title={finale ? 'Midnight question' : 'Would you rather?'} finale={finale} length={length} />
      <Sequence durationInFrames={FPS}><Sfx name="pop-1" /></Sequence>
      <Sequence from={length - 18}><Sfx name="swipe-1" volume={0.25} /></Sequence>
      {[3, 2, 1].map((s) => (
        <Sequence key={s} from={TIMER - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>
      ))}
      <Sequence from={TIMER}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
      {finale ? <Sequence from={TIMER}><Sfx name="impact-soft-1" /></Sequence> : null}
      <Voice id={`${clip(n)}_read`} at={12} />
      <Voice id={`${clip(n)}_reveal`} at={TIMER + 9} />
    </AbsoluteFill>
  );
};

export const NewYearVideo: React.FC = () => {
  const frame = useCurrentFrame();
  let at = 0;
  const base = ['#FF375F', '#5E5CE6', '#0A84FF', '#BF5AF2'];
  let wall = {from: base, to: base, since: 0};
  let last = base;
  const parts: React.ReactNode[] = [];
  const add = (key: string, length: number, node: React.ReactNode, colors = base) => {
    if (frame >= at) wall = {from: last, to: colors, since: at};
    last = colors;
    parts.push(<Sequence key={key} from={at} durationInFrames={length}>{node}</Sequence>);
    at += length;
  };
  // One composed track for the whole intro (teaser, year wheel, title), so nothing repeats or gets cut off.
  parts.push(<Sequence key="intro-sound" durationInFrames={TEASER + FLIP + HOOK}><Audio src={staticFile('kit/sfx/intro-ny.wav')} volume={(f) => interpolate(f, [18, 30, 100, 115, 270, 282], [0.9, 0.35, 0.35, 0.9, 0.9, 0.35], CLAMP)} /></Sequence>);
  parts.push(<Voice key="teaser-voice" id="teaser" at={30} />, <Voice key="hook-voice" id="hook" at={282} />);
  add('teaser', TEASER, <Teaser />, paletteFor(TEASER_N));
  add('flip', FLIP, <YearFlip length={FLIP} />);
  add('hook', HOOK, <><Title top="Play with your family!" main={episode.title} bottom={episode.subtitle} accent={ACCENTS[0]} length={HOOK} /></>);
  episode.rounds.forEach((round, r) => {
    const accent = ACCENTS[r];
    add(`round${r}`, cardLength(r), <><Voice id={`r${r + 1}_card`} at={12} /><Sfx name="whoosh-fast-1" /><Title top={`Round ${r + 1}`} main={round} bottom="Pick before the timer ends" accent={accent} length={cardLength(r)} step={r + 1} /><Sfx name="impact-soft-1" /></>, [accent, base[1], base[2], accent]);
    episode.questions.slice(r * ROUND_SIZE, (r + 1) * ROUND_SIZE).forEach((q) => add(`q${q.n}`, questionLength(q.n), <Question n={q.n} a={q.a} b={q.b} length={questionLength(q.n)} />, paletteFor(q.n)));
  });
  // Music: the party song under the three rounds, the puzzle song under the bonus rounds, then the party song's ending.
  const intro = TEASER + FLIP + HOOK; // the intro has its own composed sound
  const bonusAt = at;
  BONUS.forEach((b) => add(b.key, b.length, b.node));
  const outroAt = at;
  parts.push(
    <Music key="music-main" track="main" from={intro} to={bonusAt + FPS} />,
    <Music key="music-bonus" track="bonus" from={bonusAt - FPS} to={outroAt + FPS} />,
    <Ending key="music-end" from={outroAt} length={OUTRO} />,
  );
  add('outro', OUTRO, (
    <>
      {Array.from({length: 24}, (_, i) => (
        <Firework key={i} x={250 + ((i * 787) % 2060)} y={220 + ((i * 431) % 1000)} at={i * 18} color={[GOLD, ...ACCENTS][i % 4]} size={340} />
      ))}
      <Title top="Which choice was hardest?" main="Happy New Year 2027!" bottom="Comment your pick and subscribe" accent={GOLD} length={OUTRO + 60} />
      <Sfx name="brand-chime-1" />
      <Voice id="outro" at={45} />
    </>
  ), ['#FF9F0A', '#BF5AF2', '#FF375F', '#5E5CE6']);
  return (
    <AbsoluteFill>
      <Background {...wall} />
      {parts}
      <Watermark since={TEASER + FLIP + HOOK + CARD} until={DURATION - OUTRO} />
    </AbsoluteFill>
  );
};
