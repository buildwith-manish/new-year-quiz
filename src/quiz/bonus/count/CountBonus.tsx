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
  const prompt = typeof d.prompt === "string" ? d.prompt : "How many do you see?";
  const items = Array.isArray(d.items) ? d.items.map(String) : [];
  const count = typeof d.count === "number" ? d.count : items.length;

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <span style={{...textStyle(theme, "title"), color: theme.quiz.color.text.primary}}>{prompt}</span>
      <div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", gap: px(16), maxWidth: px(760)}}>
        {items.map((it, i) => <span key={i} style={{fontSize: px(48)}}>{it}</span>)}
      </div>
      {revealed ? <span style={{...textStyle(theme, "hero"), color: theme.quiz.color.positive}}>{count}</span> : null}
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const CountBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'COUNT'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
