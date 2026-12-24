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
  const chain = Array.isArray(d.chain) ? d.chain.map(String) : [];
  const answer = typeof d.answer === "string" ? d.answer : "";

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{display: "flex", alignItems: "center", gap: px(14), flexWrap: "wrap", justifyContent: "center"}}>
        {chain.map((word, i) => (
          <React.Fragment key={i}>
            <div style={{...glassPanel(theme, 18, {depth: 0.4}), padding: `${px(12)}px ${px(22)}px`}}>
              <span style={{...textStyle(theme, "body"), color: theme.quiz.color.text.primary}}>{word}</span>
            </div>
            <span style={{...textStyle(theme, "body"), color: accent}}>→</span>
          </React.Fragment>
        ))}
        <div style={{...glassPanel(theme, 18, {accent: revealed ? theme.quiz.color.alert : accent}), padding: `${px(12)}px ${px(26)}px`}}>
          <span style={{...textStyle(theme, "body"), color: revealed ? theme.quiz.color.alert : accent, fontWeight: 700}}>
            {revealed ? answer : "???"}
          </span>
        </div>
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const ChainReactionBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'CHAIN REACTION'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
