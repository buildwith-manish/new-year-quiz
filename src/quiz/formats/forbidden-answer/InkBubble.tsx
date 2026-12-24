import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {FORBIDDEN_LAYOUT} from './layout';

export type InkBubbleProps = {
  theme: QuizTheme;
  answer: string;
  /** 0 = concealed invisible ink, 1 = fully revealed. */
  revealProgress: number;
  accent: string;
  /** Time in seconds for deterministic shimmer. */
  t: number;
};

export const InkBubble: React.FC<InkBubbleProps> = ({theme, answer, revealProgress, accent, t}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const k = Math.max(0, Math.min(1, revealProgress));
  const blur = (1 - k) * px(18);
  const inkOpacity = 1 - k;
  const shimmerX = ((t * 140) % 200) - 50;

  return (
    <div
      style={{
        position: 'relative',
        ...glassPanel(theme, FORBIDDEN_LAYOUT.bubbleRadius, {
          accent: k > 0.5 ? theme.quiz.color.alert : accent,
        }),
        minWidth: px(FORBIDDEN_LAYOUT.bubbleMinWidth),
        maxWidth: px(FORBIDDEN_LAYOUT.bubbleMaxWidth),
        padding: `${px(26)}px ${px(44)}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          ...textStyle(theme, 'hero'),
          color: theme.quiz.color.text.primary,
          filter: `blur(${blur}px)`,
          opacity: 0.25 + 0.75 * k,
          transform: `scale(${0.94 + 0.06 * k})`,
          textAlign: 'center',
        }}
      >
        {answer}
      </span>

      {inkOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: inkOpacity,
            background: `linear-gradient(110deg, rgba(255,255,255,0.06) ${shimmerX - 25}%, rgba(255,255,255,0.22) ${shimmerX}%, rgba(255,255,255,0.06) ${shimmerX + 25}%)`,
            backdropFilter: `blur(${px(10)}px)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              ...textStyle(theme, 'label'),
              color: theme.quiz.color.text.secondary,
              letterSpacing: px(3),
              textTransform: 'uppercase',
            }}
          >
            Locked Answer
          </span>
        </div>
      ) : null}
    </div>
  );
};
