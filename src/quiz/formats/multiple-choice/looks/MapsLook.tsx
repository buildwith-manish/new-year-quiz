import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../../theme';
import type {QuestionLookProps} from './types';

export const MapsLook: React.FC<QuestionLookProps> = ({theme, question, accent, revealed, children}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const raw = (question.data ?? {}) as Record<string, unknown>;
  const locationLabel = typeof raw.locationLabel === 'string' ? raw.locationLabel : 'Location Pin';

  return (
    <div style={{...glassPanel(theme, 28, {accent}), width: px(880), overflow: 'hidden', position: 'relative'}}>
      {/* Abstract dark cartographic grid (no licensed map tiles) */}
      <div
        style={{
          height: px(120),
          background: `radial-gradient(circle at 50% 60%, ${accent}33 0%, transparent 70%), repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px ${px(28)}px), repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, transparent 1px ${px(28)}px)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: px(10),
        }}
      >
        <div
          style={{
            width: px(18),
            height: px(18),
            borderRadius: 999,
            background: accent,
            boxShadow: `0 0 ${px(18)}px ${accent}`,
          }}
        />
        <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary, textTransform: 'uppercase'}}>
          {locationLabel}
        </span>
      </div>
      <div style={{padding: px(24), display: 'flex', flexDirection: 'column', gap: px(14)}}>
        <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{question.prompt}</span>
        {revealed ? (
          <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.positive, fontWeight: 700}}>
            ✓ {question.answer}
          </span>
        ) : null}
        {children}
      </div>
    </div>
  );
};
