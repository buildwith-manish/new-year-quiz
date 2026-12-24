import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../../theme';
import {ControlCenterTiles} from './ControlCenterTiles';
import type {QuestionLookProps} from './types';

export const ControlCenterLook: React.FC<QuestionLookProps> = ({theme, question, accent, revealed, children}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const options = question.options ?? [question.answer];
  const tiles = options.map((opt, idx) => ({
    label: opt,
    active: revealed && (question.answerIndex === idx || opt === question.answer),
    accent: theme.quiz.color.positive,
  }));

  return (
    <div style={{...glassPanel(theme, 28, {accent}), width: px(880), padding: px(24), display: 'flex', flexDirection: 'column', gap: px(18)}}>
      <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{question.prompt}</span>
      <ControlCenterTiles theme={theme} tiles={tiles} accent={accent} />
      {children}
    </div>
  );
};
