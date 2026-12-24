import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {CLUE_LAYOUT} from './clueLayout';

export type WalletCardProps = {
  theme: QuizTheme;
  category: string;
  badge?: string;
  accent: string;
  children: React.ReactNode;
};

export const WalletCard: React.FC<WalletCardProps> = ({theme, category, badge, accent, children}) => {
  const px = (n: number) => ref(theme.canvas, n);

  return (
    <div
      style={{
        ...glassPanel(theme, CLUE_LAYOUT.cardRadius, {accent}),
        width: px(CLUE_LAYOUT.cardWidth),
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: px(CLUE_LAYOUT.headerHeight),
          padding: `0 ${px(CLUE_LAYOUT.cardPaddingX)}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: `linear-gradient(90deg, ${accent}33 0%, rgba(255,255,255,0.04) 100%)`,
          borderBottom: `1px solid ${theme.quiz.color.hairline}`,
        }}
      >
        <span style={{...textStyle(theme, 'label'), color: theme.quiz.color.text.primary, textTransform: 'uppercase'}}>
          {category}
        </span>
        {badge ? (
          <span
            style={{
              ...textStyle(theme, 'caption'),
              color: accent,
              padding: `${px(4)}px ${px(12)}px`,
              borderRadius: px(999),
              background: `${accent}22`,
              border: `1px solid ${accent}55`,
            }}
          >
            {badge}
          </span>
        ) : null}
      </div>
      <div style={{padding: `${px(CLUE_LAYOUT.cardPaddingY)}px ${px(CLUE_LAYOUT.cardPaddingX)}px`}}>
        {children}
      </div>
    </div>
  );
};
