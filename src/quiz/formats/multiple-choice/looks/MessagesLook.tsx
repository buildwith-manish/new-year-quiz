import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../../theme';
import type {QuestionLookProps} from './types';

export const MessagesLook: React.FC<QuestionLookProps> = ({theme, question, accent, revealed, children}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const raw = (question.data ?? {}) as Record<string, unknown>;
  const sender = typeof raw.sender === 'string' ? raw.sender : 'Quiz Host';

  return (
    <div style={{...glassPanel(theme, 28, {accent}), width: px(880), overflow: 'hidden'}}>
      <div
        style={{
          padding: `${px(14)}px ${px(24)}px`,
          borderBottom: `1px solid ${theme.quiz.color.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255,255,255,0.04)',
        }}
      >
        <span style={{...textStyle(theme, 'label'), color: theme.quiz.color.text.primary}}>{sender}</span>
        <span style={{...textStyle(theme, 'caption'), color: accent}}>Messages</span>
      </div>
      <div style={{padding: px(24), display: 'flex', flexDirection: 'column', gap: px(16)}}>
        <div
          style={{
            alignSelf: 'flex-start',
            maxWidth: '82%',
            padding: `${px(16)}px ${px(22)}px`,
            borderRadius: `${px(22)}px ${px(22)}px ${px(22)}px ${px(6)}px`,
            background: 'rgba(255,255,255,0.1)',
          }}
        >
          <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.primary}}>{question.prompt}</span>
        </div>
        {revealed ? (
          <div
            style={{
              alignSelf: 'flex-end',
              padding: `${px(14)}px ${px(22)}px`,
              borderRadius: `${px(22)}px ${px(22)}px ${px(6)}px ${px(22)}px`,
              background: accent,
            }}
          >
            <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.onAccent, fontWeight: 700}}>
              {question.answer}
            </span>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
};
