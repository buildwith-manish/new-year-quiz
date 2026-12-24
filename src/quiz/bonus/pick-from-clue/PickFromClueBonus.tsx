import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TimerBar} from '../../components/question';
import {glassPanel, levelStyle, ref, textStyle} from '../../theme';
import {BonusWrapper, type BonusRoundComponent, useBonus} from '../shared';

const PickFromClueBody: React.FC<{clue: string; options: string[]; answer: string}> = ({clue, options, answer}) => {
  const {theme, t, phase, phases, level} = useBonus();
  const px = (n: number) => ref(theme.canvas, n);
  const accent = levelStyle(theme, level).accent;
  const revealed = phase === 'reveal';
  const play = phases.play ?? {from: 1.5, to: 7.5};

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{...glassPanel(theme, 26, {accent}), padding: `${px(18)}px ${px(32)}px`, maxWidth: px(840)}}>
        <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{clue}</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: px(16), width: px(760)}}>
        {options.map((opt, i) => {
          const isAns = opt === answer;
          return (
            <div
              key={i}
              style={{
                ...glassPanel(theme, 20, {accent: revealed && isAns ? theme.quiz.color.positive : undefined, depth: 0.5}),
                padding: `${px(16)}px ${px(22)}px`,
                opacity: revealed && !isAns ? 0.4 : 1,
              }}
            >
              <span style={{...textStyle(theme, 'body'), color: revealed && isAns ? theme.quiz.color.positive : theme.quiz.color.text.primary}}>
                {opt}
              </span>
            </div>
          );
        })}
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const PickFromClueBonus: BonusRoundComponent = (props) => {
  const d = props.round.data;
  return (
    <BonusWrapper {...props} label={props.round.title ?? 'PICK FROM CLUE'}>
      <PickFromClueBody
        clue={typeof d.clue === 'string' ? d.clue : ''}
        options={Array.isArray(d.options) ? d.options.map(String) : []}
        answer={typeof d.answer === 'string' ? d.answer : ''}
      />
    </BonusWrapper>
  );
};
