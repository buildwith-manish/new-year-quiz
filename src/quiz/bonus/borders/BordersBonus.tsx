import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TimerBar} from '../../components/question';
import {glassPanel, levelStyle, ref, textStyle} from '../../theme';
import {BonusWrapper, type BonusRoundComponent, useBonus} from '../shared';

const BordersBody: React.FC<{prompt: string; neighbours: string[]; answer: string}> = ({prompt, neighbours, answer}) => {
  const {theme, t, phase, phases, level} = useBonus();
  const px = (n: number) => ref(theme.canvas, n);
  const accent = levelStyle(theme, level).accent;
  const revealed = phase === 'reveal';
  const play = phases.play ?? {from: 1.5, to: 8.5};

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{prompt}</span>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: px(12), maxWidth: px(860)}}>
        {neighbours.map((n, i) => (
          <div key={i} style={{...glassPanel(theme, 18, {accent, depth: 0.4}), padding: `${px(10)}px ${px(20)}px`}}>
            <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.primary}}>{n}</span>
          </div>
        ))}
      </div>
      {revealed ? (
        <div style={{...glassPanel(theme, 24, {accent: theme.quiz.color.positive}), padding: `${px(16)}px ${px(36)}px`}}>
          <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.positive}}>{answer}</span>
        </div>
      ) : (
        <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} />
      )}
    </AbsoluteFill>
  );
};

export const BordersBonus: BonusRoundComponent = (props) => {
  const d = props.round.data;
  return (
    <BonusWrapper {...props} label={props.round.title ?? 'BORDERS'}>
      <BordersBody
        prompt={typeof d.prompt === 'string' ? d.prompt : 'What borders all of these?'}
        neighbours={Array.isArray(d.neighbours) ? d.neighbours.map(String) : []}
        answer={typeof d.answer === 'string' ? d.answer : ''}
      />
    </BonusWrapper>
  );
};
