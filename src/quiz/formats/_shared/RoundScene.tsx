import React from 'react';
import {RevealEngine, TimerBar} from '../../components/question';
import {clamp01, riseStyle, springIn} from '../../screens/shared';
import {glassPanel, layoutOf, ref, textStyle, type QuizTheme} from '../../theme';
import type {RoundProps} from './types';

/**
 * The round every format gets for free: the counter, the prompt, the options as answer chips, the countdown, the
 * reveal and the did-you-know line. A format that draws its own round passes `renderRound` to the shared player.
 *
 * Every word comes from the episode (the prompt, the options, the answer, the did-you-know); the layout is the only
 * thing written here.
 */
export const SharedRound: React.FC<RoundProps> = ({theme, question, accent, frame, phase, phases, revealed, totalQuestions, number}) => {
  const fps = theme.canvas.fps;
  const t = frame / fps;
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const options = question.options ?? [];
  const answer = question.answerIndex ?? 0;
  const readAt = phases.read.from / fps;
  const timerAt = phases.timer.from / fps;
  const timerLen = (phases.timer.to - phases.timer.from) / fps;
  const holdAt = phases.hold.from / fps;
  const dyk = phases.dyk ? {from: phases.dyk.from / fps, to: phases.dyk.to / fps} : undefined;
  const introP = springIn(t, 0);
  const readP = springIn(t, readAt);
  const dykP = dyk ? clamp01((t - dyk.from) / 0.25) * (1 - clamp01((t - (dyk.to - 0.4)) / 0.4)) : 0;
  const width = Math.min(880, L.content.w);

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: r(L.safeX), right: r(L.safeX), top: r(L.content.top), bottom: r(L.safeBottom), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: r(18)}}>
        <div
          style={{
            ...glassPanel(theme, radius.card, {accent}),
            width: r(width),
            padding: r(28),
            display: 'flex',
            flexDirection: 'column',
            gap: r(18),
            opacity: clamp01(introP * 1.5),
            transform: `translateY(${r(18) * (1 - clamp01(introP))}px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: r(16)}}>
            <span style={textStyle(theme, 'counter', {color: color.text.secondary, scale: 1.2})}>
              {number}/{totalQuestions}
            </span>
            <span style={{...textStyle(theme, 'label', {color: accent}), ...riseStyle(readP, r(10))}}>{phase}</span>
          </div>
          <div style={textStyle(theme, 'title')}>{question.prompt}</div>
          {options.length > 0 ? (
            <div style={{opacity: clamp01(readP * 1.4)}}>
              <RevealEngine theme={theme} options={options} answer={answer} t={t} from={holdAt} mode="full" accent={accent} enterAt={readAt} />
            </div>
          ) : null}
          {!revealed && options.length === 0 ? (
            <div style={{...textStyle(theme, 'hero', {color: color.text.primary}), ...riseStyle(springIn(t, holdAt + 0.2), r(14))}}>{question.answer}</div>
          ) : null}
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <TimerBar theme={theme} t={t} start={timerAt} duration={timerLen} accent={accent} width={520} />
          </div>
        </div>
        {dyk && question.didYouKnow ? (
          <div
            style={{
              ...glassPanel(theme, radius.xl, {accent, depth: 0.6}),
              maxWidth: r(width),
              padding: `${r(12)}px ${r(20)}px`,
              opacity: dykP,
              transform: `translateY(${r(16) * (1 - dykP)}px)`,
            }}
          >
            <span style={textStyle(theme, 'body', {scale: 1.05})}>{question.didYouKnow}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
