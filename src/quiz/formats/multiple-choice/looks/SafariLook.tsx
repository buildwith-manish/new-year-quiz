import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../../theme';
import type {QuestionLookProps} from './types';

export const SafariLook: React.FC<QuestionLookProps> = ({theme, question, accent, revealed, children}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const raw = (question.data ?? {}) as Record<string, unknown>;
  const url = typeof raw.url === 'string' ? raw.url : 'quiz.example.org';

  return (
    <div style={{...glassPanel(theme, 28, {accent}), width: px(880), overflow: 'hidden'}}>
      <div
        style={{
          padding: `${px(12)}px ${px(20)}px`,
          borderBottom: `1px solid ${theme.quiz.color.hairline}`,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            padding: `${px(6)}px ${px(22)}px`,
            borderRadius: px(12),
            background: 'rgba(255,255,255,0.08)',
            ...textStyle(theme, 'caption'),
            color: theme.quiz.color.text.secondary,
          }}
        >
          🔒 {url}
        </div>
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
