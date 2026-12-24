import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TimerBar} from '../../components/question';
import {glassPanel, levelStyle, ref, textStyle} from '../../theme';
import {BonusWrapper, type BonusRoundComponent, useBonus} from '../shared';

const Body: React.FC<{d: Record<string, unknown>}> = ({d}) => {
  const {theme, t, phase, phases, level} = useBonus();
  const px = (n: number) => ref(theme.canvas, n);
  const accent = levelStyle(theme, level).accent;
  const revealed = phase === 'reveal';
  const play = phases.play ?? {from: 1.4, to: 7.4};
  const prefix = typeof d.prefix === "string" ? d.prefix : "";
  const answer = typeof d.answer === "string" ? d.answer : "";

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{...glassPanel(theme, 26, {accent}), padding: `${px(22)}px ${px(36)}px`, maxWidth: px(860)}}>
        <span style={{...textStyle(theme, "title"), color: theme.quiz.color.text.primary}}>
          {prefix}{revealed ? <span style={{color: theme.quiz.color.positive}}> {answer}</span> : " ___"}
        </span>
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const AutocompleteBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'AUTOCOMPLETE'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
