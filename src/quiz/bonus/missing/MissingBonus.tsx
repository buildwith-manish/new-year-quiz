import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TimerBar} from '../../components/question';
import {glassPanel, levelStyle, ref, textStyle} from '../../theme';
import {BonusWrapper, type BonusRoundComponent, useBonus} from '../shared';

const MissingBody: React.FC<{prompt: string; items: string[]; missing: string}> = ({prompt, items, missing}) => {
  const {theme, t, phase, phases, level} = useBonus();
  const px = (n: number) => ref(theme.canvas, n);
  const accent = levelStyle(theme, level).accent;
  const revealed = phase === 'reveal';
  const play = phases.play ?? {from: 1.5, to: 8.5};

  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(24), padding: px(60)}}>
      <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{prompt}</span>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: px(12), maxWidth: px(920)}}>
        {items.map((item, i) => (
          <div key={i} style={{...glassPanel(theme, 16, {depth: 0.4}), padding: `${px(10)}px ${px(18)}px`}}>
            <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.secondary}}>{item}</span>
          </div>
        ))}
        <div
          style={{
            ...glassPanel(theme, 16, {accent: revealed ? theme.quiz.color.positive : accent}),
            padding: `${px(10)}px ${px(22)}px`,
            borderStyle: revealed ? 'solid' : 'dashed',
          }}
        >
          <span style={{...textStyle(theme, 'body'), color: revealed ? theme.quiz.color.positive : accent, fontWeight: 700}}>
            {revealed ? missing : '???'}
          </span>
        </div>
      </div>
      {!revealed ? <TimerBar theme={theme} t={t} start={play.from} duration={Math.max(0.5, play.to - play.from)} accent={accent} width={560} /> : null}
    </AbsoluteFill>
  );
};

export const MissingBonus: BonusRoundComponent = (props) => {
  const d = props.round.data;
  const prompt = typeof d.prompt === 'string' ? d.prompt : 'Which one is missing?';
  const items = Array.isArray(d.items) ? d.items.map(String) : [];
  const missing = typeof d.missing === 'string' ? d.missing : '';
  return (
    <BonusWrapper {...props} label={props.round.title ?? 'MISSING'}>
      <MissingBody prompt={prompt} items={items} missing={missing} />
    </BonusWrapper>
  );
};
