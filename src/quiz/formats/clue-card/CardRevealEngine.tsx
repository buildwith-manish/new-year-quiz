import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {ref, textStyle, type QuizTheme} from '../../theme';

export type CardRevealEngineProps = {
  theme: QuizTheme;
  answer: string;
  subtitle?: string;
  revealed: boolean;
  revealStartSec: number;
  t: number;
};

export const CardRevealEngine: React.FC<CardRevealEngineProps> = ({
  theme,
  answer,
  subtitle,
  revealed,
  revealStartSec,
  t,
}) => {
  if (!revealed) return null;
  const px = (n: number) => ref(theme.canvas, n);
  const p = iosSpring(t - revealStartSec, SPRING.SNAPPY);

  return (
    <div
      style={{
        marginTop: px(20),
        padding: `${px(18)}px ${px(24)}px`,
        borderRadius: px(20),
        background: `${theme.quiz.color.positive}22`,
        border: `1.5px solid ${theme.quiz.color.positive}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: px(4),
        opacity: Math.max(0, Math.min(1, p)),
        transform: `scale(${0.92 + 0.08 * p})`,
      }}
    >
      <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{answer}</span>
      {subtitle ? (
        <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary}}>{subtitle}</span>
      ) : null}
    </div>
  );
};
