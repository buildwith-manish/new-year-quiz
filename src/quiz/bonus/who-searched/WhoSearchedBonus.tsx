import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TimerBar} from '../../components/question';
import {glassPanel, levelStyle, ref, textStyle} from '../../theme';
import {BonusWrapper, type BonusRoundComponent, useBonus} from '../shared';

const WhoSearchedBody: React.FC<{query: string; answer: string}> = ({query, answer}) => {
  const {theme, t, phase, phases, level} = useBonus();
  const px = (n: number) => ref(theme.canvas, n);
  const accent = levelStyle(theme, level).accent;
  const revealed = phase === 'reveal';
  const play = phases.play ?? {from: 1.5, to: 8.0};

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <span style={{...textStyle(theme, 'label'), color: theme.quiz.color.text.secondary, textTransform: 'uppercase'}}>Who Searched This?</span>
      <div style={{...glassPanel(theme, 26, {accent}), padding: `${px(20)}px ${px(32)}px`, maxWidth: px(840)}}>
        <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>🔍 {query}</span>
      </div>
      {revealed ? (
        <div style={{...glassPanel(theme, 22, {accent: theme.quiz.color.positive}), padding: `${px(16)}px ${px(36)}px`}}>
          <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.positive}}>{answer}</span>
        </div>
      ) : (
        <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} />
      )}
    </AbsoluteFill>
  );
};

export const WhoSearchedBonus: BonusRoundComponent = (props) => {
  const d = props.round.data;
  return (
    <BonusWrapper {...props} label={props.round.title ?? 'WHO SEARCHED'}>
      <WhoSearchedBody
        query={typeof d.query === 'string' ? d.query : ''}
        answer={typeof d.answer === 'string' ? d.answer : ''}
      />
    </BonusWrapper>
  );
};
