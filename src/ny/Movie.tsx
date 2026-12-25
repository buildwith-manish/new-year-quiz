import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import movies from '../../episodes/movies.json';
import {C, CLAMP, Confetti, DISPLAY, FPS, GLASS, PUSH, SHADOW, Screen, Sfx, Shine, findFile, useSpring} from './theme';
import {BONUS, BonusBody} from './Bonus';
import {Watermark} from './Watermark';

const LEVELS = [
  {name: 'Easy', sec: 6, tint: C.green, count: 15},
  {name: 'Medium', sec: 7, tint: C.orange, count: 15},
  {name: 'Hard', sec: 8, tint: C.red, count: 15},
];
/** One bonus game follows each of these movie questions; the last one is the finale. */
const BONUS_AFTER = [10, 20, 30, 40, 45];
const BONUS_LEVEL = {name: 'Bonus', sec: 10, tint: C.yellow, count: BONUS_AFTER.length};
const BONUS_CARD = 1.5 * FPS;
type Level = (typeof LEVELS)[number];
const MOVIES = LEVELS.reduce((t, l) => t + l.count, 0);
const TOTAL = MOVIES + BONUS_AFTER.length;
/** Levels whose three clues flip over one at a time across the question, instead of nearly all at once. */
const PROGRESSIVE_REVEAL = new Set(['Hard']);
const REVEAL = 3 * FPS;
const HOOK = 2.5 * FPS;
const CARD = 3 * FPS;
const OUTRO = 10 * FPS;
const TEASER = 3.5 * FPS;
/** The first round card is shorter, so question 1 arrives sooner. */
const FIRST_CARD = 1.5 * FPS;
const SCORE = 3 * FPS;
/** The clue set shown in the cold open (its answer is not revealed there). */
const TEASER_SET = 31;
/** Seconds after the start of a Hard question at which clues A, B and C flip over. */
const HARD_CLUES = [0, 2, 4];
const pad = (n: number) => String(n).padStart(2, '0');
/** Measured length in seconds of each clip in public/voiceover, keyed by its id in lines.csv. */
export type VoiceLengths = Record<string, number>;
/** A question's read clip starts this long after its screen appears, once the slide-in is mostly done. */
const READ_AT = 20;
/** The reveal clip starts this long after the answer appears. */
const REVEAL_VOICE_AT = 15;
/** Breathing space after a clip before anything else happens. */
const VOICE_PAD = 18;
/** Optional mid-countdown lines: movie number to clip id. */
const HYPE: Record<number, string> = {7: 'hype1', 23: 'hype2', 34: 'hype3', 40: 'hype4'};
const center: React.CSSProperties = {display: 'flex', alignItems: 'center', justifyContent: 'center'};

/** The picture is the card: rounded corners and a soft shadow. Springs up, then flips from a lock. */
const ClueImage: React.FC<{id: string; index: number; at: number; zoomEnd: number; delay?: number}> = ({id, index, at, zoomEnd, delay = 8}) => {
  const frame = useCurrentFrame();
  const rise = useSpring(delay + index * 6, 14);
  const turn = useSpring(at, 15, 120);
  const letter = 'ABC'[index];
  const file = findFile(`movie/${id}${letter}`);
  const zoom = interpolate(frame, [at, zoomEnd], [1, 1.12], CLAMP);
  const face: React.CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden', ...center};
  return (
    <div style={{position: 'absolute', top: 310, left: 140 + index * 780, width: 720, height: 720, opacity: Math.min(1, rise),
      transform: `translateY(${(1 - rise) * 160}px) scale(${0.85 + 0.15 * rise})`}}>
      <div style={{width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d',
        transform: `perspective(2400px) rotateY(${(1 - turn) * 180}deg)`}}>
        <div style={{...face, transform: 'rotateY(180deg)', flexDirection: 'column', gap: 30, color: C.grey}}>
          <svg width={160} height={190} viewBox="0 0 160 190">
            <path d="M40 85V55a40 40 0 0 1 80 0v30" fill="none" stroke={C.grey} strokeWidth={20} />
            <rect x={15} y={80} width={130} height={105} rx={28} fill={C.grey} />
          </svg>
          <div style={{fontSize: 68}}>{`Clue ${index + 1}`}</div>
        </div>
        <div style={face}>
          {/* The card stays still; the picture zooms inside it, so neighbouring cards never touch. */}
          <div style={{width: '100%', height: '100%', borderRadius: 96, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}}>
            <div style={{width: '100%', height: '100%', ...center, fontSize: 70, color: C.grey, transform: `scale(${zoom})`}}>
              {file ? <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : `${id}${letter}.png`}
            </div>
          </div>
        </div>
      </div>
      <Sequence from={at} durationInFrames={FPS}><Sfx name={`pop-${index + 1}`} volume={0.45} /></Sequence>
    </div>
  );
};

/** Floating glass header: level, question number and overall progress. */
const Header: React.FC<{n: number; level: Level}> = ({n, level}) => {
  const fill = useSpring(10, 18);
  return (
    <>
      <div style={{position: 'absolute', top: 100, left: 140, ...GLASS, borderRadius: 60, padding: '18px 52px', fontSize: 52, display: 'flex', alignItems: 'center', gap: 32}}>
        <span style={{color: level.tint}}>{level.name}</span>
        <span style={{width: 3, height: 48, background: 'rgba(255,255,255,0.22)'}} />
        <span>{`${n} of ${TOTAL}`}</span>
      </div>
      <div style={{position: 'absolute', top: 108, width: '100%', textAlign: 'center', fontFamily: DISPLAY, fontSize: 82}}>{level.name === 'Bonus' ? 'Bonus Games' : 'Guess the Movie'}</div>
      <div style={{position: 'absolute', top: 236, left: 880, width: 800, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.14)'}}>
        <div style={{width: `${((n - 1 + fill) / TOTAL) * 100}%`, height: '100%', borderRadius: 7, background: level.tint}} />
      </div>
    </>
  );
};

const Ring: React.FC<{start: number; timer: number}> = ({start, timer}) => {
  const frame = useCurrentFrame();
  const left = Math.min(timer, Math.max(0, start + timer - frame));
  const urgent = left <= 3 * FPS;
  const color = urgent ? C.red : C.blue;
  const beat = urgent ? Math.exp(-((frame - start - timer + 3 * FPS) % FPS) / 14) : 0;
  const c = 2 * Math.PI * 100;
  return (
    <div style={{position: 'absolute', left: 1160, top: 1100, width: 240, height: 240, borderRadius: 120, boxShadow: SHADOW, transform: `scale(${1 + 0.14 * beat})`}}>
      <svg width={240} height={240} viewBox="0 0 240 240">
        <circle cx={120} cy={120} r={120} fill="#1C1C26" />
        <circle cx={120} cy={120} r={100} fill="none" stroke={`${color}40`} strokeWidth={24} />
        <circle cx={120} cy={120} r={100} fill="none" stroke={color} strokeWidth={24} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - left / timer)} transform="rotate(-90 120 120)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, ...center, fontFamily: DISPLAY, fontSize: 108, color: urgent ? C.red : C.ink}}>{Math.ceil(left / FPS)}</div>
    </div>
  );
};

/** The answer arrives like a notification: it springs up with a green check. */
const Answer: React.FC<{title: string; at: number}> = ({title, at}) => {
  const s = useSpring(at, 13);
  const check = useSpring(at + 14, 10);
  return (
    <div style={{position: 'absolute', top: 1115, width: '100%', ...center}}>
      <div style={{position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 44, ...GLASS, borderRadius: 100,
        padding: '30px 80px 30px 40px', whiteSpace: 'nowrap', fontFamily: DISPLAY, fontSize: title.length > 30 ? 76 : 100,
        opacity: Math.min(1, s), transform: `translateY(${(1 - s) * 220}px) scale(${0.7 + 0.3 * s})`}}>
        <svg width={140} height={140} viewBox="0 0 140 140" style={{transform: `scale(${check})`}}>
          <circle cx={70} cy={70} r={70} fill={C.green} />
          <path d="M38 72l22 22 43-46" fill="none" stroke="white" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {title}
        <Shine at={at + 18} />
      </div>
    </div>
  );
};

/** Plays public/voiceover/<id>.mp3 from frame `at`, if the file exists. */
const Voice: React.FC<{id: string; at: number}> = ({id, at}) => {
  const file = findFile(`voiceover/${id}`);
  return file ? <Sequence from={at}><Audio src={staticFile(file)} /></Sequence> : null;
};

/** Frames of one question: read clip, then the countdown, then the reveal. Screens stretch to fit longer clips. */
const questionTiming = (voice: VoiceLengths, read: string, reveal: string, sec: number) => {
  const start = voice[read] ? READ_AT + Math.ceil(voice[read] * FPS) : 0;
  const end = start + sec * FPS;
  const after = voice[reveal] ? Math.max(REVEAL, REVEAL_VOICE_AT + Math.ceil(voice[reveal] * FPS) + VOICE_PAD) : REVEAL;
  return {start, end, length: end + after};
};

/** Background music level: in the gaps, and while a voice clip is playing. */
const MUSIC = 0.13;
const MUSIC_UNDER_VOICE = 0.06;
/** Frames the music takes to dip before a clip and to come back after it. */
const DUCK = 20;

/** Loops public/music/background.mp3 quietly under the whole video, dipping while the voice speaks. */
const Music: React.FC<{spans: [number, number][]; duration: number}> = ({spans, duration}) => (
  <Audio src={staticFile('music/background.mp3')} loop loopVolumeCurveBehavior="extend" volume={(f) => {
    const away = spans.reduce((d, [a, b]) => Math.min(d, Math.max(a - f, f - b, 0)), DUCK);
    const level = MUSIC_UNDER_VOICE + (MUSIC - MUSIC_UNDER_VOICE) * (away / DUCK);
    return level * interpolate(f, [0, FPS, duration - 2 * FPS, duration], [0, 1, 1, 0], CLAMP);
  }} />
);

/** n is the position in the video; item is the movie number, or the bonus game index. */
const Question: React.FC<{n: number; item: number; level: Level; read: string; reveal: string; start: number}> = ({n, item, level, read, reveal, start}) => {
  const frame = useCurrentFrame();
  const timer = level.sec * FPS;
  const end = start + timer;
  const id = pad(item);
  const punch = useSpring(end, 11);
  const bonus = level.name === 'Bonus' ? item : -1;
  const hype = bonus < 0 ? HYPE[item] : undefined;
  return (
    <AbsoluteFill>
      <Header n={n} level={level} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * punch})`}}>
        {bonus >= 0 ? <BonusBody i={bonus} start={start} timer={timer} /> : [0, 1, 2].map((i) => (
          <ClueImage key={i} id={id} index={i} at={PROGRESSIVE_REVEAL.has(level.name) && i > 0 ? start + HARD_CLUES[i] * FPS : 18 + i * 14} zoomEnd={end} />
        ))}
        <Confetti at={end} x={1280} y={1180} />
        {frame < end ? <Ring start={start} timer={timer} /> : <Answer title={bonus >= 0 ? BONUS[bonus].answer : movies[item - 1]} at={end} />}
      </AbsoluteFill>
      {[3, 2, 1].map((s) => <Sequence key={s} from={end - s * FPS} durationInFrames={FPS}><Sfx name="number-tick-1" /></Sequence>)}
      <Sequence from={end}><Sfx name="chime-success-1" volume={0.5} /></Sequence>
      <Voice id={read} at={READ_AT} />
      {hype ? <Voice id={hype} at={start + FPS / 2} /> : null}
      <Voice id={reveal} at={end + REVEAL_VOICE_AT} />
    </AbsoluteFill>
  );
};

/** Cold open: the three pictures are there on frame one, with a question and a promise. */
const Teaser: React.FC = () => {
  const title = useSpring(0, 13);
  const bubble = useSpring(75, 12);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontFamily: DISPLAY, fontSize: 132, transform: `scale(${0.92 + 0.08 * title})`}}>Can you name this movie?</div>
      {[0, 1, 2].map((i) => <ClueImage key={i} id={pad(TEASER_SET)} index={i} at={-FPS} delay={-FPS} zoomEnd={TEASER} />)}
      <div style={{position: 'absolute', top: 1110, width: '100%', ...center}}>
        <div style={{background: C.blue, color: 'white', fontFamily: DISPLAY, fontSize: 84, padding: '36px 84px', borderRadius: 100, boxShadow: SHADOW, transform: `scale(${bubble})`}}>{`The answer is at question ${TEASER_SET + BONUS_AFTER.filter((b) => b < TEASER_SET).length}`}</div>
      </div>
      <Sequence from={0} durationInFrames={FPS}><Sfx name="pop-1" /></Sequence>
      <Sequence from={75} durationInFrames={FPS}><Sfx name="pop-3" /></Sequence>
    </AbsoluteFill>
  );
};

/** Title screen: rows of clue pictures drift behind the name and the three levels. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useSpring(6, 12);
  const b = useSpring(18);
  return (
    <AbsoluteFill>
      {[1, 16, 34].map((first, row) => (
        <div key={row} style={{position: 'absolute', top: row * 490 - 10, left: -500, display: 'flex', gap: 40, opacity: 0.45, transform: `translateX(${(row % 2 ? -1 : 1) * frame * 2}px)`}}>
          {Array.from({length: 8}, (_, i) => {
            const file = findFile(`movie/${pad(first + i)}A`);
            return file ? <Img key={i} src={staticFile(file)} style={{width: 450, height: 450, borderRadius: 72, objectFit: 'cover'}} /> : null;
          })}
        </div>
      ))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(7,7,12,0.94) 30%, rgba(7,7,12,0.45) 80%)'}} />
      <AbsoluteFill style={{...center, flexDirection: 'column', gap: 80, fontFamily: DISPLAY}}>
        <div style={{fontSize: 230, transform: `scale(${0.8 + 0.2 * a})`}}>Guess the Movie</div>
        <div style={{display: 'flex', gap: 48, opacity: Math.min(1, b), transform: `translateY(${(1 - b) * 80}px)`}}>
          {[...LEVELS, BONUS_LEVEL].map((l) => (
            <div key={l.name} style={{...GLASS, borderRadius: 70, padding: '28px 70px', fontSize: 72, color: l.tint}}>{l.name}</div>
          ))}
        </div>
      </AbsoluteFill>
      <Sfx name="brand-chime-1" />
    </AbsoluteFill>
  );
};

/** App-icon style tile with a clapperboard. */
const Icon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{borderRadius: size * 0.23, boxShadow: SHADOW}}>
    <rect width={100} height={100} fill={C.blue} />
    <rect x={22} y={43} width={56} height={34} rx={6} fill="white" />
    <g transform="rotate(-12 22 40)">
      <rect x={22} y={27} width={56} height={13} rx={3} fill="white" />
      {[30, 46, 62].map((x) => <path key={x} d={`M${x} 27h8l-6 13h-8z`} fill="#1C1C1E" />)}
    </g>
  </svg>
);

/** Centered title screen whose parts spring in one after another. */
const Card: React.FC<{art: React.ReactNode; title: string; sub: string}> = ({art, title, sub}) => {
  const a = useSpring(10, 12);
  const b = useSpring(20);
  const c = useSpring(30);
  const rise = (s: number): React.CSSProperties => ({opacity: Math.min(1, s), transform: `translateY(${(1 - s) * 90}px)`});
  return (
    <AbsoluteFill style={{...center, flexDirection: 'column', textAlign: 'center', fontFamily: DISPLAY}}>
      <div style={{transform: `scale(${a})`}}>{art}</div>
      <div style={{fontSize: 168, margin: '70px 160px 30px', ...rise(b)}}>{title}</div>
      <div style={{fontSize: 68, fontWeight: 600, color: C.grey, ...rise(c)}}>{sub}</div>
    </AbsoluteFill>
  );
};

const Badge: React.FC<{text: string; color: string}> = ({text, color}) => (
  <div style={{width: 320, height: 320, borderRadius: 90, background: color, color: 'white', fontSize: 160, boxShadow: SHADOW, ...center}}>{text}</div>
);

const buildTimeline = (voice: VoiceLengths) => {
  let at = 0;
  const parts: React.ReactNode[] = [];
  /** [first, last] frame of every voice clip, so the music can dip under it. */
  const spans: [number, number][] = [];
  const speak = (clip: string, from: number) => {
    if (voice[clip]) spans.push([from, from + Math.ceil(voice[clip] * FPS)]);
  };
  const add = (key: string, length: number, tint: string, node: React.ReactNode) => {
    // Each screen stays for PUSH extra frames underneath the one sliding over it.
    parts.push(
      <Sequence key={key} from={at} durationInFrames={length + PUSH}>
        <Screen length={length} tint={tint} first={at === 0}>
          {node}
          {at === 0 ? null : <Sfx name="swipe-1" volume={0.3} />}
        </Screen>
      </Sequence>,
    );
    at += length;
  };
  /** A title card that lasts at least `min` frames, longer if its clip needs it. */
  const card = (key: string, min: number, tint: string, clip: string, clipAt: number, node: React.ReactNode) => {
    const length = voice[clip] ? Math.max(min, clipAt + Math.ceil(voice[clip] * FPS) + VOICE_PAD) : min;
    speak(clip, at + clipAt);
    add(key, length, tint, <>{node}<Voice id={clip} at={clipAt} /></>);
    return length;
  };
  const question = (n: number, item: number, level: Level, read: string, reveal: string) => {
    const t = questionTiming(voice, read, reveal, level.sec);
    speak(read, at + READ_AT);
    if (level.name !== 'Bonus' && HYPE[item]) speak(HYPE[item], at + t.start + FPS / 2);
    speak(reveal, at + t.end + REVEAL_VOICE_AT);
    add(`q${n}`, t.length, level.tint, <Question n={n} item={item} level={level} read={read} reveal={reveal} start={t.start} />);
  };
  card('teaser', TEASER, C.blue, 'hook', 6, <Teaser />);
  card('title', HOOK, C.blue, 'title', 24, <Title />);
  let movie = 0;
  let n = 0;
  let bonus = 0;
  LEVELS.forEach((level, r) => {
    card(level.name, r === 0 ? FIRST_CARD : CARD, level.tint, `l${r + 1}_intro`, 12, (
      <>
        <Confetti at={24} x={1280} y={420} />
        <Card art={<Badge text={`${r + 1}`} color={level.tint} />} title={`${level.name} round`} sub={`${level.sec} seconds each`} />
        <Sfx name="impact-soft-1" volume={0.45} />
      </>
    ));
    for (let i = 0; i < level.count; i++) {
      movie++;
      n++;
      question(n, movie, level, `q${pad(movie)}_read`, `q${pad(movie)}_reveal`);
      if (BONUS_AFTER.includes(movie)) {
        card(`bonus-card${bonus}`, BONUS_CARD, BONUS_LEVEL.tint, `b${bonus + 1}_card`, 12, (
          <>
            <Card art={<Badge text="★" color={BONUS_LEVEL.tint} />} title="Bonus game!" sub={BONUS[bonus].name} />
            <Sfx name="impact-soft-1" volume={0.45} />
          </>
        ));
        n++;
        question(n, bonus, BONUS_LEVEL, `b${bonus + 1}_intro`, `b${bonus + 1}_reveal`);
        bonus++;
      }
    }
    if (r < LEVELS.length - 1) {
      card(`score${n}`, SCORE, C.blue, `score${n}`, 20, <><Card art={<Badge text={`${n}`} color={C.blue} />} title={`How many out of ${n}?`} sub="Keep counting" /><Sfx name="brand-chime-2" /></>);
    }
  });
  const introEnd = TEASER + HOOK + FIRST_CARD;
  const outro = card('outro', OUTRO, C.purple, 'outro', 45, (
    <>
      {[30, 150, 270, 390].map((f, i) => <Confetti key={f} at={f} x={i % 2 ? 2000 : 560} y={1250} />)}
      <Card art={<Icon size={320} />} title="What's your score?" sub="Comment it and subscribe" />
      <Sfx name="brand-chime-1" />
    </>
  ));
  return {parts, spans, duration: at, introEnd, outroStart: at - outro};
};

export const durationFor = (voice: VoiceLengths) => buildTimeline(voice).duration;

export const MovieQuiz: React.FC<{voice: VoiceLengths}> = ({voice}) => {
  const {parts, spans, duration, introEnd, outroStart} = buildTimeline(voice);
  return <AbsoluteFill style={{background: '#07070C'}}><Music spans={spans} duration={duration} />{parts}<Watermark since={introEnd} until={outroStart} /></AbsoluteFill>;
};
