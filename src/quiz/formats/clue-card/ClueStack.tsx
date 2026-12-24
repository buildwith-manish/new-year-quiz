import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {ref, textStyle, type QuizTheme} from '../../theme';
import {fitClueFontSize} from './clueFit';
import {CLUE_LAYOUT} from './clueLayout';

export type ClueStackProps = {
  theme: QuizTheme;
  clues: readonly string[];
  revealTimes: readonly number[];
  t: number;
  accent: string;
};

export const ClueStack: React.FC<ClueStackProps> = ({theme, clues, revealTimes, t, accent}) => {
  const px = (n: number) => ref(theme.canvas, n);

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: px(CLUE_LAYOUT.clueGap), width: '100%'}}>
      {clues.map((clue, i) => {
        const at = revealTimes[i] ?? 0;
        const p = t >= at ? iosSpring(t - at, SPRING.SNAPPY) : 0;
        if (p <= 0.01) return null;
        const fontSize = fitClueFontSize(clue);
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: px(14),
              padding: `${px(12)}px ${px(16)}px`,
              borderRadius: px(16),
              background: 'rgba(255,255,255,0.06)',
              border: `1px solid rgba(255,255,255,0.1)`,
              opacity: Math.max(0, Math.min(1, p)),
              transform: `translateY(${(1 - p) * px(12)}px)`,
            }}
          >
            <span
              style={{
                ...textStyle(theme, 'caption'),
                color: accent,
                fontWeight: 700,
                minWidth: px(28),
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span
              style={{
                ...textStyle(theme, 'body'),
                fontSize: px(fontSize),
                color: theme.quiz.color.text.primary,
                lineHeight: 1.25,
              }}
            >
              {clue}
            </span>
          </div>
        );
      })}
    </div>
  );
};
