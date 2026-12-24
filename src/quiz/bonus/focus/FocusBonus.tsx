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
  const play = phases.play ?? {from: 1.4, to: 8.4};
  const clue = typeof d.clue === "string" ? d.clue : "";
  const answer = typeof d.answer === "string" ? d.answer : "";
  const playDur = Math.max(0.5, play.to - play.from);
  const k = revealed ? 1 : Math.max(0, Math.min(1, (t - play.from) / playDur));

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{...glassPanel(theme, 28, {accent}), padding: `${px(28)}px ${px(44)}px`}}>
        <span style={{...textStyle(theme, "hero"), color: theme.quiz.color.text.primary, filter: `blur(${(1 - k) * px(14)}px)`}}>{clue}</span>
      </div>
      {revealed ? <span style={{...textStyle(theme, "title"), color: theme.quiz.color.positive}}>{answer}</span> : null}
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const FocusBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'FOCUS'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
