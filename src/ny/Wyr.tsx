import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import episode from '../../episodes/new-year.json';
import {ACCENTS, Background, Confetti, FONT, FPS, Firework, FireworkTransition, GOLD, Sfx, Title, YearFlip, findFile} from './theme';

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

/** How lit a card is (0 to 1). The light swaps sides, twice as fast in the last 3 s, then both light up at zero. */
const spotlight = (frame: number, side: 'A' | 'B') => {
  if (frame >= TIMER) return 1;
  const slow = TIMER - 3 * FPS;
  const beat = Math.min(frame, slow) / (0.75 * FPS) + Math.max(0, frame - slow) / (0.375 * FPS);
  const a = 0.5 + 0.5 * Math.max(-1, Math.min(1, 3 * Math.cos(Math.PI * beat)));
  return (side === 'A' ? a : 1 - a) * interpolate(frame, [30, 54], [0, 1], CLAMP);
};

const Option: React.FC<{n: number; side: 'A' | 'B'; label: string; accent: string; lit: number; size?: number}> = ({n, side, label, accent, lit, size = 1}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: FPS, config: {damping: 14, mass: 0.8}});
  const since = frame - TIMER;
  const bounce = since > 0 ? Math.abs(Math.sin(since / 9)) * Math.exp(-since / 30) : 0;
  const float = frame < TIMER ? Math.sin(frame / 28 + (side === 'A' ? 0 : Math.PI)) * 14 * interpolate(frame, [TIMER - 30, TIMER], [1, 0], CLAMP) : 0;
  const dir = side === 'A' ? -1 : 1;
  const id = `${String(n).padStart(2, '0')}${side}`;
  const file = findFile(`newyear/${id}`);
  return (
    <div style={{position: 'absolute', top: 230, left: side === 'A' ? 120 : 1400, width: 1040, height: 990, borderRadius: 64, boxSizing: 'border-box',
      background: '#17103f', border: `10px solid ${lit > 0.5 ? GOLD : accent}`,
      boxShadow: `0 0 ${30 + 80 * lit}px ${lit > 0.5 ? GOLD : accent}${lit > 0.5 ? 'cc' : '66'}, 0 30px 60px rgba(0,0,0,0.5)`,
      transform: `translate(${(1 - enter) * dir * 1400}px, ${-bounce * 40}px) scale(${size * (1 + 0.022 * lit + bounce * 0.012)})`,
      display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{width: 760, height: 760, marginTop: 36, transform: `translateY(${float}px)`}}>
        {file ? (
          <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 48}} />
        ) : (
          <div style={{width: '100%', height: '100%', borderRadius: 48, background: `${accent}3d`, fontSize: 80, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{`${id}.png`}</div>
        )}
      </div>
      <div style={{flex: 1, display: 'flex', alignItems: 'center', fontSize: label.length > 17 ? 76 : 90, fontWeight: 700, textAlign: 'center'}}>{label}</div>
    </div>
  );
};

const OrBadge: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const pop = spring({frame: frame - 14, fps: FPS, config: {damping: 10}});
  return (
    <div style={{position: 'absolute', top: 430, left: 1190, width: 180, height: 180, borderRadius: 90, boxSizing: 'border-box', background: accent,
      border: '8px solid white', boxShadow: `0 0 ${60 + 25 * Math.sin(frame / 12)}px 12px ${accent}`, transform: `scale(${pop})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 700, color: '#12082e'}}>OR</div>
  );
};

/** Gold countdown ring. On the midnight question it becomes a clock whose hand lands on 12 at zero. */
const Timer: React.FC<{clock: boolean}> = ({clock}) => {
  const frame = useCurrentFrame();
  const done = frame >= TIMER;
  const left = Math.max(0, Math.ceil((TIMER - frame) / FPS));
  const progress = interpolate(frame, [0, TIMER], [0, 1], CLAMP);
  const urgent = !done && left <= 3;
  const pulse = urgent ? 1 + 0.12 * Math.exp(-((frame % FPS) / 14)) : 1;
  const around = 2 * Math.PI * 92;
  return (
    <div style={{position: 'absolute', top: 750, left: 1170, width: 220, height: 220, transform: `scale(${pulse * (clock ? 1.35 : 1)})`}}>
      <svg width={220} height={220} viewBox="0 0 220 220" style={{filter: `drop-shadow(0 0 ${urgent ? 28 : 12}px ${GOLD})`}}>
        <circle cx={110} cy={110} r={92} fill={done && !clock ? GOLD : '#12082e'} stroke="rgba(255,214,10,0.22)" strokeWidth={18} />
        <circle cx={110} cy={110} r={92} fill="none" stroke={GOLD} strokeWidth={18} strokeLinecap="round" transform="rotate(-90 110 110)"
          strokeDasharray={around} strokeDashoffset={done ? 0 : around * progress} />
        {clock ? (
          <>
            {Array.from({length: 12}, (_, i) => (
              <line key={i} x1={110} y1={34} x2={110} y2={i ? 44 : 54} stroke="white" strokeWidth={i ? 4 : 9} transform={`rotate(${i * 30} 110 110)`} />
            ))}
            <line x1={110} y1={110} x2={110} y2={40} stroke={GOLD} strokeWidth={10} strokeLinecap="round" transform={`rotate(${progress * 360} 110 110)`} />
            <circle cx={110} cy={110} r={12} fill="white" />
          </>
        ) : null}
      </svg>
      {clock ? null : (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
          fontSize: 100, color: done ? '#12082e' : GOLD}}>{left}</div>
      )}
    </div>
  );
};

/** Big callout under the cards: PICK! at zero, with a 3-2-1 before it on the midnight question. */
const Callout: React.FC<{countdown: boolean}> = ({countdown}) => {
  const frame = useCurrentFrame();
  const left = Math.ceil((TIMER - frame) / FPS);
  if (left > (countdown ? 3 : 0) && frame < TIMER) return null;
  const since = frame < TIMER ? frame % FPS : frame - TIMER;
  const pop = spring({frame: since, fps: FPS, config: {damping: 10}});
  return (
    <div style={{position: 'absolute', top: 1240, width: '100%', height: 150, textAlign: 'center', lineHeight: '150px', fontSize: 140, fontWeight: 700,
      color: GOLD, textShadow: `0 0 50px ${GOLD}`, transform: `scale(${0.5 + 0.5 * pop})`}}>{frame < TIMER ? left : 'PICK!'}</div>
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

const Header: React.FC<{title: string; count?: string; gold?: boolean}> = ({title, count, gold}) => (
  <>
    <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontSize: gold ? 100 : 80, lineHeight: '110px', fontWeight: 700,
      color: gold ? GOLD : 'white', textShadow: gold ? `0 0 50px ${GOLD}` : '0 6px 0 rgba(0,0,0,0.4)'}}>{title}</div>
    {count ? <div style={{position: 'absolute', top: 92, left: 120, fontSize: 56, fontWeight: 600}}>{count}</div> : null}
    <div style={{position: 'absolute', top: 97, right: 120, fontSize: 48, fontWeight: 600, opacity: 0.7}}>QUIZ MATRIX</div>
  </>
);

const Teaser: React.FC = () => {
  const q = episode.questions[TEASER_N - 1];
  const accent = ACCENTS[0];
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white'}}>
      <Header title="Which would you pick?" />
      <Option n={q.n} side="A" label={q.a} accent={accent} lit={0} />
      <Option n={q.n} side="B" label={q.b} accent={accent} lit={0} />
      <OrBadge accent={accent} />
      <Sfx name="whoosh-fast-2" />
      <Sequence from={20}><Sfx name="pop-1" /></Sequence>
    </AbsoluteFill>
  );
};

const Question: React.FC<{n: number; a: string; b: string; accent: string}> = ({n, a, b, accent}) => {
  const frame = useCurrentFrame();
  const voice = findFile(`voiceover/q${String(n).padStart(2, '0')}`);
  const finale = n === episode.questions.length;
  const midnight = finale && frame >= TIMER;
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: 'white'}}>
      {/* Effects are drawn first, so the cards and text always sit on top of them. */}
      <Sequence from={TIMER}>
        <Confetti x={1280} y={1420} seed={`m${n}`} />
        <Confetti x={60} y={1300} seed={`l${n}`} count={45} />
        <Confetti x={2500} y={1300} seed={`r${n}`} count={45} />
      </Sequence>
      {finale ? <FinaleFireworks /> : null}
      <Header title={midnight ? 'Happy New Year 2027!' : finale ? 'Midnight Question!' : 'Would You Rather?'} count={`${n} / ${episode.questions.length}`} gold={midnight} />
      <Option n={n} side="A" label={a} accent={accent} lit={spotlight(frame, 'A')} size={finale ? 0.86 : 1} />
      <Option n={n} side="B" label={b} accent={accent} lit={spotlight(frame, 'B')} size={finale ? 0.86 : 1} />
      <OrBadge accent={accent} />
      <Timer clock={finale} />
      <Callout countdown={finale} />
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
    add(`round${r}`, CARD, <><FireworkTransition accent={accent} /><Title top={`Round ${r + 1}`} main={round} bottom="Pick before the timer ends" accent={accent} /><Sfx name="impact-soft-1" /></>, accent);
    episode.questions.slice(r * ROUND_SIZE, (r + 1) * ROUND_SIZE).forEach((q) => add(`q${q.n}`, QUESTION, <Question n={q.n} a={q.a} b={q.b} accent={accent} />, accent));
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
    </AbsoluteFill>
  );
};
