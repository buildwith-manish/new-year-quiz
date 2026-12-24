import React from 'react';
import {ChoiceChip, RevealEngine, TimerBar} from '../../components/question';
import {layoutOf, ref, textStyle} from '../../theme';
import type {RoundProps} from '../_shared';
import {QuestionLook, resolveLookName} from './looks';

/**
 * The multiple-choice round: the question sits in its iOS look frame (Messages, Maps, Photos, Safari, Control
 * Center) and the options are answer chips under it, with the countdown below the chips.
 *
 * The Control Center look draws the options itself (as control-centre tiles), so that one look shows the tiles
 * instead of the chips and the reveal lights the right tile.
 */
export const MultipleChoiceRound: React.FC<RoundProps> = ({theme, question, accent, frame, phases, revealed, totalQuestions, number}) => {
  const fps = theme.canvas.fps;
  const t = frame / fps;
  const L = layoutOf(theme);
  const px = (n: number) => ref(theme.canvas, n);
  const options = question.options ?? [];
  const answer = question.answerIndex ?? 0;
  const readAt = phases.read.from / fps;
  const holdAt = phases.hold.from / fps;
  const timerAt = phases.timer.from / fps;
  const timerLen = (phases.timer.to - phases.timer.from) / fps;
  const look = resolveLookName(question);
  const optionsInLook = look === 'control-center';
  const stagger = theme.motion.stagger.tight;
  const width = Math.min(880, L.content.w);

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(16)}}>
      <div style={{width: px(width), display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <span style={textStyle(theme, 'counter', {color: theme.quiz.color.text.secondary, scale: 1.2})}>
          {number}/{totalQuestions}
        </span>
      </div>
      <QuestionLook theme={theme} question={question} look={look} accent={accent} revealed={revealed} t={t} />
      {!optionsInLook ? (
        <div style={{width: px(width)}}>
          <RevealEngine theme={theme} options={options} answer={answer} t={t} from={holdAt} mode="full" accent={accent} enterAt={readAt}>
            {(states) => (
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: px(14)}}>
                {states.map((s) => (
                  <ChoiceChip
                    key={s.index}
                    theme={theme}
                    index={s.index}
                    text={options[s.index]}
                    state={s.chipState === 'greyed' ? 'idle' : s.chipState}
                    grey={s.phase === 'eliminated' ? 1 : s.phase === 'eliminating' ? s.elim : 0}
                    highlight={s.highlight}
                    t={t}
                    enterAt={readAt + s.index * stagger}
                    stateAt={s.chipState === 'correct' ? holdAt + s.stateAt : undefined}
                    accent={accent}
                    height={78}
                  />
                ))}
              </div>
            )}
          </RevealEngine>
        </div>
      ) : null}
      <div style={{width: px(width), display: 'flex', justifyContent: 'center'}}>
        <TimerBar theme={theme} t={t} start={timerAt} duration={timerLen} accent={accent} width={520} />
      </div>
    </div>
  );
};
