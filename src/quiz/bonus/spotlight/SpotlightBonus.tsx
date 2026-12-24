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

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{...glassPanel(theme, 28, {accent}), padding: `${px(28)}px ${px(44)}px`, background: `radial-gradient(circle at ${30 + ((t * 45) % 40)}% 50%, ${accent}33 0%, rgba(0,0,0,0.6) 75%)`}}>
        <span style={{...textStyle(theme, "title"), color: theme.quiz.color.text.primary}}>{clue}</span>
      </div>
      {revealed ? <span style={{...textStyle(theme, "title"), color: theme.quiz.color.positive}}>{answer}</span> : null}
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const SpotlightBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'SPOTLIGHT'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
