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
  const prompt = typeof d.prompt === "string" ? d.prompt : "";
  const answers = Array.isArray(d.answers) ? d.answers.map(String) : [];

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <span style={{...textStyle(theme, "title"), color: theme.quiz.color.text.primary}}>{prompt}</span>
      <div style={{display: "flex", gap: px(18)}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{...glassPanel(theme, 24, {accent: revealed ? theme.quiz.color.alert : accent}), padding: `${px(20)}px ${px(28)}px`, minWidth: px(220), textAlign: "center"}}>
            <span style={{...textStyle(theme, "title"), color: revealed ? theme.quiz.color.alert : theme.quiz.color.text.hint}}>
              {revealed ? (answers[i] ?? "—") : `LOCK ${i + 1}`}
            </span>
          </div>
        ))}
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const TripleLockBonus: BonusRoundComponent = (props) => (
  <BonusWrapper {...props} label={props.round.title ?? 'TRIPLE LOCK'}>
    <Body d={props.round.data} />
  </BonusWrapper>
);
