import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {enter} from '../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, mixHex, ref, textStyle, type QuizTheme} from '../../quiz/theme';
import {
  AnswerCard,
  AnswerPicture,
  ClueReveal,
  HintEmoji,
  RevealEngine,
  Timer,
  UrgentEdge,
  revealBeats,
  revealEndSec,
} from '../../quiz/components/question';
import {DEMO, demoPicture, type QuestionDemoContent} from './episode';

export interface QuestionDemoProps {
  theme: QuizTheme;
  content?: QuestionDemoContent;
}

/** Timeline of the question screen, seconds: read 0..1, timer 1..1+timerSec, reveal from there. */
export const questionTimeline = (timerSec: number) => ({timerStart: 1, revealStart: 1 + timerSec + 0.3});

const appear = (theme: QuizTheme, t: number, i: number): React.CSSProperties => {
  const s = enter(t, 0.15 + i * theme.motion.stagger.base, theme.motion.spring.SMOOTH, theme.canvas.fps);
  const k = Math.min(theme.canvas.width, theme.canvas.height) / 1080;
  return {opacity: s.opacity, transform: `translateY(${s.y * k}px) scale(${s.scale})`, filter: s.blur > 0.05 ? `blur(${s.blur * k}px)` : undefined};
};

/** Question screen: the question, the four chips with their reveal, and every timer variant running on the same clock. */
export const QuestionScreen: React.FC<QuestionDemoProps> = ({theme, content = DEMO}) => {
  const frame = useCurrentFrame();
  const t = frame / theme.canvas.fps;
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const lv = levelStyle(theme, content.levelIndex);
  const {color, radius, space} = theme.quiz;
  const {timerStart, revealStart} = questionTimeline(content.timerSec);
  const portrait = theme.quiz.orientation === 'portrait';
  const mode = lv.index >= 2 ? 'full' : 'fast';
  const T = {theme, t, start: timerStart, duration: content.timerSec, accent: lv.accent};

  return (
    <AbsoluteFill style={{background: color.bg, fontFamily: theme.quiz.font.text}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <UrgentEdge theme={theme} t={t} start={timerStart} duration={content.timerSec} />
      <div style={{position: 'absolute', left: r(L.content.left), top: r(L.content.top), width: r(L.content.w), height: r(L.content.h), display: 'flex', flexDirection: 'column', gap: r(space.lg)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: r(L.hudH), ...appear(theme, t, 0)}}>
          <Timer variant="island" {...T} size={170} />
          <Timer variant="number" {...T} />
        </div>
        <div style={{...glassPanel(theme, radius.card, {accent: lv.accent}), padding: r(space.xl), ...appear(theme, t, 1)}}>
          <div style={textStyle(theme, 'title')}>{content.question}</div>
        </div>
        <div style={{display: 'flex', flexDirection: portrait ? 'column' : 'row', gap: r(space.xl), alignItems: 'center', flex: 1, minHeight: 0}}>
          <div style={{flex: 1.4, width: portrait ? '100%' : undefined}}>
            <RevealEngine theme={theme} t={t} options={content.options} answer={content.answer} from={revealStart} mode={mode} accent={lv.accent} enterAt={0.4} />
          </div>
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(space.lg)}}>
            <Timer variant="ring" {...T} size={220} readyAt={0.4} dissolveSec={0.3} />
            <div style={{width: '100%'}}>
              <Timer variant="bar" {...T} width={portrait ? 560 : 420} />
            </div>
          </div>
        </div>
        <div style={{...textStyle(theme, 'caption', {color: color.text.hint}), ...appear(theme, t, 4)}}>
          {content.footer} / reveal {mode} ends {revealEndSec(mode).toFixed(2)} s after hold
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Seconds at which the answers demo switches from the cards to the clue reveal. */
export const ANSWERS_SPLIT = 3.4;

/** Answer screen: part one has the text card, picture with caption and hint tiles; part two has the clue reveal. One clock, two parts. */
export const AnswersScreen: React.FC<QuestionDemoProps> = ({theme, content = DEMO}) => {
  const frame = useCurrentFrame();
  const clock = frame / theme.canvas.fps;
  const second = clock >= ANSWERS_SPLIT;
  const t = second ? clock - ANSWERS_SPLIT : clock;
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const lv = levelStyle(theme, content.levelIndex);
  const {color, space} = theme.quiz;
  const portrait = theme.quiz.orientation === 'portrait';
  const pic = demoPicture(mixHex('#000000', lv.accent, 0.35), mixHex('#FFFFFF', lv.accent, 0.5), 'orb');
  const clueA = demoPicture('#00000000', mixHex('#FFFFFF', lv.accent, 0.4), 'ring');
  const clueB = demoPicture('#00000000', mixHex('#FFFFFF', lv.accent, 0.6), 'landscape');
  const beats = revealBeats(2.4);
  const tileSize = portrait ? 300 : 320;

  return (
    <AbsoluteFill style={{background: color.bg, fontFamily: theme.quiz.font.text}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <div style={{position: 'absolute', left: r(L.content.left), top: r(L.content.top), width: r(L.content.w), height: r(L.content.h), display: 'flex', flexDirection: 'column', gap: r(space.xl), alignItems: 'center', justifyContent: 'center'}}>
        {second ? (
          <ClueReveal theme={theme} t={t} tiles={[{src: clueA, tone: color.green}, {src: clueB, tone: color.red}]} title={content.clueTitle} start={beats.full} timerSec={2.2} segments={content.clueSegments} accent={lv.accent} enterAt={0.2} tileSize={tileSize} />
        ) : (
          <>
            <div style={{display: 'flex', flexDirection: portrait ? 'column' : 'row', gap: r(space.xl), alignItems: 'center'}}>
              <AnswerCard theme={theme} t={t} title={content.answerTitle} badge={content.badge} lines={content.lines.map((l, i) => ({...l, at: 0.6 + i * 0.5}))} appearAt={0.2} titleAt={0.45} accent={lv.accent} width={portrait ? 560 : 440} />
              <AnswerPicture theme={theme} t={t} src={pic} name={content.caption.name} detail={content.caption.detail} appearAt={0.8} accent={lv.accent} width={portrait ? 520 : 360} />
            </div>
            <HintEmoji theme={theme} t={t} emoji={content.emoji} from={1.2} size={portrait ? 100 : 90} />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};
