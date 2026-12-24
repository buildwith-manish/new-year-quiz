import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {FORBIDDEN_LAYOUT} from './layout';

export type ExclusionChipsProps = {
  theme: QuizTheme;
  exclusions: readonly string[];
};

export const ExclusionChips: React.FC<ExclusionChipsProps> = ({theme, exclusions}) => {
  if (exclusions.length === 0) return null;
  const px = (n: number) => ref(theme.canvas, n);

  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: px(FORBIDDEN_LAYOUT.chipGap)}}>
      {exclusions.map((word, i) => (
        <div
          key={i}
          style={{
            ...glassPanel(theme, 999, {accent: theme.quiz.color.alert, depth: 0.4}),
            padding: `${px(8)}px ${px(18)}px`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: px(8),
          }}
        >
          <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.alert}}>✕</span>
          <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary}}>{word}</span>
        </div>
      ))}
    </div>
  );
};
