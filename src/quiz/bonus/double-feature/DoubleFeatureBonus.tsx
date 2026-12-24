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
  const play = phases.play ?? {from: 1.4, to: 9.4};
  const first = typeof d.first === "string" ? d.first : "";
  const second = typeof d.second === "string" ? d.second : "";
  const answers = Array.isArray(d.answers) ? d.answers.map(String) : [];

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{display: "flex", gap: px(24)}}>
        {[first, second].map((clue, i) => (
          <div key={i} style={{...glassPanel(theme, 24, {accent}), padding: `${px(22)}px ${px(28)}px`, width: px(380), display: "flex", flexDirection: "column", gap: px(10)}}>
            <span style={{...textStyle(theme, "body"), color: theme.quiz.color.text.primary}}>{clue}</span>
            {revealed && answers[i] ? <span style={{...textStyle(theme, "title"), color: theme.quiz.color.positive}}>{answers[i]}</span> : null}
          </div>
        ))}
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const DoubleFeatureBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'DOUBLE ROUND'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
