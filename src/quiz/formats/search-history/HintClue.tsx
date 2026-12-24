import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';

export type HintClueProps = {
  theme: QuizTheme;
  hint: string;
  emoji?: string;
  accent: string;
  /** Time in seconds when the hint enters. */
  at: number;
  /** Current scene time in seconds. */
  t: number;
};

export const HintClue: React.FC<HintClueProps> = ({theme, hint, emoji, accent, at, t}) => {
  if (t < at) return null;
  const px = (n: number) => ref(theme.canvas, n);
  const p = iosSpring(t - at, SPRING.SNAPPY);

  return (
    <div
      style={{
        ...glassPanel(theme, 20, {accent, depth: 0.5}),
        padding: `${px(10)}px ${px(20)}px`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: px(10),
        opacity: Math.max(0, Math.min(1, p)),
        transform: `translateY(${(1 - p) * px(12)}px)`,
      }}
    >
      {emoji ? <span style={{fontSize: px(22)}}>{emoji}</span> : null}
      <span style={{...textStyle(theme, 'caption'), color: accent, textTransform: 'uppercase'}}>Hint</span>
      <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.primary}}>{hint}</span>
    </div>
  );
};
