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
  const play = phases.play ?? {from: 1.4, to: 7.9};
  const items = Array.isArray(d.items) ? d.items.map(String) : [];
  const odd = typeof d.odd === "string" ? d.odd : "";

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <div style={{display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: px(16), width: px(740)}}>
        {items.map((it, i) => {
          const isOdd = it === odd;
          return (
            <div key={i} style={{...glassPanel(theme, 22, {accent: revealed && isOdd ? theme.quiz.color.alert : undefined, depth: 0.5}), padding: `${px(18)}px ${px(24)}px`, opacity: revealed && !isOdd ? 0.45 : 1}}>
              <span style={{...textStyle(theme, "body"), color: revealed && isOdd ? theme.quiz.color.alert : theme.quiz.color.text.primary}}>{it}</span>
            </div>
          );
        })}
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const OddOneOutBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'ODD ONE OUT'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
