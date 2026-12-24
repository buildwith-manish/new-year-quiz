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
  const prompt = typeof d.prompt === "string" ? d.prompt : "Pick the right tile";
  const tiles = Array.isArray(d.tiles) ? d.tiles.map(String) : [];
  const answer = typeof d.answer === "string" ? d.answer : "";

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <span style={{...textStyle(theme, "title"), color: theme.quiz.color.text.primary}}>{prompt}</span>
      <div style={{display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: px(14), width: px(720)}}>
        {tiles.map((tile, i) => {
          const hit = revealed && tile === answer;
          return (
            <div key={i} style={{...glassPanel(theme, 20, {accent: hit ? theme.quiz.color.positive : undefined, depth: 0.5}), padding: `${px(16)}px ${px(22)}px`, opacity: revealed && !hit ? 0.4 : 1}}>
              <span style={{...textStyle(theme, "body"), color: hit ? theme.quiz.color.positive : theme.quiz.color.text.primary}}>{tile}</span>
            </div>
          );
        })}
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const ControlCenterBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'CONTROL CENTER'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
