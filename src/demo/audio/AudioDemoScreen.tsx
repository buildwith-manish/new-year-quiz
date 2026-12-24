import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CueTrack} from '../../kit/audio';
import {SPRING, emphasize, enter, enterStyle, leave} from '../../kit/motion';
import {unit} from '../../kit/tokens';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type QuizTheme} from '../../quiz/theme';
import type {AudioEpisode} from './episode';
import {audioSchedule} from './schedule';

const RING = {size: 260, stroke: 14};

/** Question card, countdown ring and answer, driven by the same schedule as the sound cues. A pure function of the frame. */
export const AudioDemoScreen: React.FC<{theme: QuizTheme; episode: AudioEpisode}> = ({theme, episode}) => {
  const frame = useCurrentFrame();
  const {fps} = theme.canvas;
  const t = frame / fps;
  const s = audioSchedule(episode);
  const r = (n: number) => ref(theme.canvas, n);
  const k = unit(theme);
  const L = layoutOf(theme);
  const {color, radius, space} = theme.quiz;
  const lv = levelStyle(theme, episode.level);

  const revealed = t >= s.revealAt;
  const warning = !revealed && t >= s.warnAt;
  const beat = [...s.beats].reverse().find((b) => t >= b.at);
  const remaining = revealed ? 0 : (beat?.remaining ?? episode.countdownSeconds);
  const left = Math.min(1, Math.max(0, (s.revealAt - t) / episode.countdownSeconds));
  const accent = revealed ? color.positive : warning ? color.alert : lv.accent;
  const pulse = beat && !revealed ? emphasize(beat.at, {hold: 0.1, response: SPRING.SNAPPY}).progress(t) : 0;
  const caption = revealed ? episode.captions.reveal : warning ? episode.captions.warning : beat ? episode.captions.tick : episode.captions.ready;

  const motion = (e: ReturnType<typeof enter>) => enterStyle({...e, y: e.y * k, blur: e.blur * k});
  const card = motion(enter(t, episode.introAt, SPRING.GENTLE, fps));
  const timer = motion(revealed ? leave(t, s.revealAt, SPRING.SNAPPY, fps) : enter(t, episode.introAt + theme.motion.stagger.base, SPRING.SMOOTH, fps));
  const answer = motion(enter(t, s.revealAt, SPRING.SNAPPY, fps));

  const c = RING.size / 2;
  const rad = c - RING.stroke / 2;
  const length = 2 * Math.PI * rad;
  const stage: React.CSSProperties = {position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'};

  return (
    <AbsoluteFill style={{background: color.bg, fontFamily: theme.quiz.font.text}}>
      <IosBackground theme={theme} accent={accent} background={lv.background} />
      <div style={{position: 'absolute', left: r(L.content.left), top: r(L.content.top), width: r(L.content.w), height: r(L.content.h), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(space.lg)}}>
        <div style={{...glassPanel(theme, radius.card, {accent}), alignSelf: 'stretch', padding: r(space.xl), textAlign: 'center', ...card}}>
          <div style={textStyle(theme, 'label', {color: accent, scale: 0.8})}>{episode.label}</div>
          <div style={{...textStyle(theme, 'title', {scale: 0.85}), marginTop: r(space.md)}}>{episode.question}</div>
        </div>
        <div style={{position: 'relative', flex: 1, alignSelf: 'stretch'}}>
          <div style={{...stage, ...timer}}>
            <div style={{position: 'relative', width: r(RING.size), height: r(RING.size), transform: `scale(${1 + (warning ? 0.08 : 0.03) * pulse})`}}>
              <svg width="100%" height="100%" viewBox={`0 0 ${RING.size} ${RING.size}`} style={{transform: 'rotate(-90deg)'}}>
                <circle cx={c} cy={c} r={rad} fill="none" stroke={color.fill} strokeWidth={RING.stroke} />
                <circle cx={c} cy={c} r={rad} fill="none" stroke={accent} strokeWidth={RING.stroke} strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - left)} />
              </svg>
              <div style={{...stage, ...textStyle(theme, 'number', {color: warning ? accent : color.text.primary, scale: 0.8})}}>{remaining || ''}</div>
            </div>
          </div>
          <div style={{...stage, opacity: revealed ? 1 : 0}}>
            <div style={{...glassPanel(theme, radius.pill, {accent}), padding: `${r(space.lg)}px ${r(space.xxl * 2)}px`, ...answer}}>
              <div style={textStyle(theme, 'hero', {color: color.positive})}>{episode.answer}</div>
            </div>
          </div>
        </div>
        <div style={textStyle(theme, 'label', {color: color.text.secondary, scale: 0.8})}>{caption}</div>
      </div>
      <CueTrack cues={s.cues} fps={fps} seed={episode.seed} />
    </AbsoluteFill>
  );
};
