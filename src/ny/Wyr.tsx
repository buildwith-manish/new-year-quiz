import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import episode from '../../episodes/new-year.json';
import {ACCENTS, Background, Confetti, FONT, FPS, Firework, GLASS, GOLD, Sfx, Title, YearFlip, findFile, pop} from './theme';
import {Watermark} from './Watermark';

const TEASER = 3 * FPS;
const FLIP = 2 * FPS;
const HOOK = 2 * FPS; // teaser + flip + hook = 7 s, so every question starts on the same frame as before
const CARD = 3 * FPS;
const ROUND_SIZE = 15;
const TIMER = episode.timerSec * FPS;
const QUESTION = TIMER + episode.pickSec * FPS;
const OUTRO = 8 * FPS;
export const DURATION = TEASER + FLIP + HOOK + 3 * CARD + episode.questions.length * QUESTION + OUTRO;
const TEASER_N = 42; // Robot Helper vs Pet Dragon
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const TINTS = {A: ['#FF9F0A', '#FF375F'], B: ['#64D2FF', '#5E5CE6']} as const;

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
const Option: React.FC<{n: number; side: 'A' | 'B'; label: string; lit: number}> = ({n, side, label, lit}) => {
  const frame = useCurrentFrame();
  const enter = pop(frame - (side === 'A' ? 0 : 6));
  const file = findFile(`newyear/${String(n).padStart(2, '0')}${side}`);
  const [from, to] = TINTS[side];
  return (
    <div style={{position: 'absolute', top: 280, left: side === 'A' ? 100 : 1310, width: 1150, height: 1070, borderRadius: 96, overflow: 'hidden',
      background: `linear-gradient(150deg, ${from}, ${to})`, opacity: Math.min(1, enter),
      boxShadow: `0 ${30 + 30 * lit}px ${60 + 80 * lit}px ${to}${lit > 0.5 ? 'aa' : '44'}, inset 0 3px 2px rgba(255,255,255,0.5)`,
      transform: `translateY(${(1 - enter) * 260 - 24 * lit}px) scale(${0.97 + 0.035 * lit})`, filter: `brightness(${0.68 + 0.32 * lit})`}}>
      {file ? (
        <>
          <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + Math.min(frame, TIMER) / TIMER * 0.06})`}} />
          <div style={{...GLASS, background: 'rgba(12,10,32,0.45)', position: 'absolute', left: 36, right: 36, bottom: 36, borderRadius: 64,
            padding: '44px 40px', textAlign: 'center', fontSize: label.length > 17 ? 82 : 98, fontWeight: 700}}>{label}</div>
        </>
      ) : (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 70px', fontSize: 170, lineHeight: 1.08,
          fontWeight: 700, letterSpacing: '-0.03em', textShadow: '0 10px 40px rgba(0,0,0,0.25)'}}>{label}</AbsoluteFill>
      )}
      <div style={{...GLASS, position: 'absolute', top: 40, left: 40, width: 110, height: 110, borderRadius: 55, fontSize: 60, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{side}</div>
    </div>
  );
};

const OrBadge: React.FC = () => (
  <div style={{position: 'absolute', top: 715, left: 1180, width: 200, height: 200, borderRadius: 100, background: 'white', color: '#1C1C1E',
    boxShadow: '0 24px 70px rgba(0,0,0,0.45)', transform: `scale(${pop(useCurrentFrame() - 16)})`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 700}}>or</div>
);

/** A Dynamic Island that holds the question count and countdown, then widens to say pick now. */
const Island: React.FC<{n: number; title: string; finale: boolean}> = ({n, title, finale}) => {
  const frame = useCurrentFrame();
  const done = frame >= TIMER;
  const left = Math.max(0, Math.ceil((TIMER - frame) / FPS));
  const urgent = !done && left <= 3;
  const open = pop(frame - TIMER);
  const beat = urgent ? 1 + 0.14 * Math.exp(-((frame % FPS) / 12)) : 1;
  const color = urgent ? '#FF453A' : finale ? GOLD : '#30D158';
  const around = 2 * Math.PI * 62;
  const width = interpolate(open, [0, 1], [1240, finale ? 1560 : 1380]);
  return (
    <>
      <div style={{position: 'absolute', top: 60, left: 1280 - width / 2, width, height: 168, borderRadius: 84, background: '#000',
        boxShadow: `0 24px 60px rgba(0,0,0,0.4), 0 0 ${done ? 90 : 0}px ${GOLD}99`, transform: `scale(${0.9 + 0.1 * pop(frame)})`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 0 70px', boxSizing: 'border-box'}}>
        <div style={{width: 210, fontSize: 52, fontWeight: 600, color: '#8E8E93'}}>{n} of {episode.questions.length}</div>
        <div style={{fontSize: 70, fontWeight: 700, whiteSpace: 'nowrap', color: done ? GOLD : 'white'}}>
          {done ? (finale ? 'Happy New Year 2027!' : 'Pick now!') : title}
        </div>
        <div style={{width: 210, display: 'flex', justifyContent: 'flex-end'}}>
          <div style={{position: 'relative', width: 140, height: 140, transform: `scale(${beat})`}}>
            <svg width={140} height={140}>
              <circle cx={70} cy={70} r={62} fill="none" stroke={`${color}33`} strokeWidth={14} />
              <circle cx={70} cy={70} r={62} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" transform="rotate(-90 70 70)"
                strokeDasharray={around} strokeDashoffset={done ? 0 : around * (frame / TIMER)} />
            </svg>
            <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 700, color}}>{done ? '\u2713' : left}</AbsoluteFill>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1392, left: 1030, width: 500, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.18)'}}>
        <div style={{width: `${(n / episode.questions.length) * 100}%`, height: '100%', borderRadius: 6, background: 'white'}} />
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
      <Option n={q.n} side="A" label={q.a} lit={1} />
      <Option n={q.n} side="B" label={q.b} lit={1} />
      <OrBadge />
      <Sfx name="whoosh-fast-2" />
      <Sequence from={20}><Sfx name="pop-1" /></Sequence>
    </AbsoluteFill>
  );
};

const Question: React.FC<{n: number; a: string; b: string}> = ({n, a, b}) => {
  const frame = useCurrentFrame();
  const voice = findFile(`voiceover/q${String(n).padStart(2, '0')}`);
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
      <Option n={n} side="A" label={a} lit={spotlight(frame, 'A')} />
      <Option n={n} side="B" label={b} lit={spotlight(frame, 'B')} />
      <OrBadge />
      <Island n={n} title={finale ? 'Midnight question' : 'Would you rather?'} finale={finale} />
      <Sequence durationInFrames={FPS}><Sfx name="pop-1" /></Sequence>
      {[3, 2, 1].map((s) => (
        <Sequence key={s} from={TIMER - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>
      ))}
      <Sequence from={TIMER}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
      {finale ? <Sequence from={TIMER}><Sfx name="impact-soft-1" /></Sequence> : null}
      {voice ? <Sequence from={6}><Audio src={staticFile(voice)} /></Sequence> : null}
    </AbsoluteFill>
  );
};

export const NewYearVideo: React.FC = () => {
  const frame = useCurrentFrame();
  let at = 0;
  let accentNow = ACCENTS[0];
  const parts: React.ReactNode[] = [];
  const add = (key: string, length: number, node: React.ReactNode, accent = ACCENTS[0]) => {
    if (frame >= at) accentNow = accent;
    parts.push(<Sequence key={key} from={at} durationInFrames={length}>{node}</Sequence>);
    at += length;
  };
  add('teaser', TEASER, <Teaser />);
  add('flip', FLIP, <YearFlip />);
  add('hook', HOOK, <><Title top="Play with your family!" main={episode.title} bottom={episode.subtitle} accent={ACCENTS[0]} /><Sfx name="brand-chime-1" /></>);
  episode.rounds.forEach((round, r) => {
    const accent = ACCENTS[r];
    add(`round${r}`, CARD, <><Sfx name="whoosh-fast-1" /><Title top={`Round ${r + 1}`} main={round} bottom="Pick before the timer ends" accent={accent} /><Sfx name="impact-soft-1" /></>, accent);
    episode.questions.slice(r * ROUND_SIZE, (r + 1) * ROUND_SIZE).forEach((q) => add(`q${q.n}`, QUESTION, <Question n={q.n} a={q.a} b={q.b} />, accent));
  });
  add('outro', OUTRO, (
    <>
      {Array.from({length: 24}, (_, i) => (
        <Firework key={i} x={250 + ((i * 787) % 2060)} y={220 + ((i * 431) % 1000)} at={i * 18} color={[GOLD, ...ACCENTS][i % 4]} size={340} />
      ))}
      <Title top="Which choice was hardest?" main="Happy New Year 2027!" bottom="Comment your pick and subscribe" accent={GOLD} />
      <Sfx name="brand-chime-1" />
    </>
  ), ACCENTS[2]);
  return (
    <AbsoluteFill>
      <Background accent={accentNow} />
      {parts}
      <Watermark since={TEASER + FLIP + HOOK + CARD} until={DURATION - OUTRO} />
    </AbsoluteFill>
  );
};
