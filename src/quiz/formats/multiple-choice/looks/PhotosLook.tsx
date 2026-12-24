import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../../theme';
import type {QuestionLookProps} from './types';

export const PhotosLook: React.FC<QuestionLookProps> = ({theme, question, accent, revealed, children}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const raw = (question.data ?? {}) as Record<string, unknown>;
  const meta = typeof raw.photoMeta === 'string' ? raw.photoMeta : 'Camera Roll · Info';

  return (
    <div style={{...glassPanel(theme, 28, {accent}), width: px(880), overflow: 'hidden'}}>
      <div
        style={{
          padding: `${px(12)}px ${px(22)}px`,
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${theme.quiz.color.hairline}`,
        }}
      >
        <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary}}>{meta}</span>
        <span style={{...textStyle(theme, 'caption'), color: accent}}>Photos</span>
      </div>
      <div style={{padding: px(24), display: 'flex', flexDirection: 'column', gap: px(14)}}>
        <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{question.prompt}</span>
        {revealed ? (
          <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.positive, fontWeight: 700}}>
            {question.answer}
          </span>
        ) : null}
        {children}
      </div>
    </div>
  );
};
