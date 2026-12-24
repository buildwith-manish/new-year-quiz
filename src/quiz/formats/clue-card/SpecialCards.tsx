import React from 'react';
import {AbsoluteFill} from 'remotion';
import {IosBackground, ref, textStyle, type QuizTheme} from '../../theme';
import {WalletCard} from './WalletCard';

export type FinalCardProps = {
  theme: QuizTheme;
  title: string;
  subtitle: string;
  badge?: string;
  accent: string;
};

export const FinalCard: React.FC<FinalCardProps> = ({theme, title, subtitle, badge = 'FINAL', accent}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} />
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <WalletCard theme={theme} category="Final Card" badge={badge} accent={accent}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(12), padding: `${px(24)}px 0`}}>
            <span style={{...textStyle(theme, 'hero'), color: theme.quiz.color.text.primary, textAlign: 'center'}}>{title}</span>
            <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.secondary, textAlign: 'center'}}>{subtitle}</span>
          </div>
        </WalletCard>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type PredictionsProps = {
  theme: QuizTheme;
  heading: string;
  items: readonly string[];
  accent: string;
};

export const Predictions: React.FC<PredictionsProps> = ({theme, heading, items, accent}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} />
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <WalletCard theme={theme} category={heading} badge={`${items.length} PICKS`} accent={accent}>
          <div style={{display: 'flex', flexDirection: 'column', gap: px(12)}}>
            {items.map((item, i) => (
              <div key={i} style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.primary}}>
                {i + 1}. {item}
              </div>
            ))}
          </div>
        </WalletCard>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type WalletCollectionProps = {
  theme: QuizTheme;
  heading: string;
  cards: readonly {title: string; badge?: string; accent: string}[];
};

export const WalletCollection: React.FC<WalletCollectionProps> = ({theme, heading, cards}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={cards[0]?.accent ?? theme.quiz.color.blue} />
      <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(18)}}>
        <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{heading}</span>
        <div style={{display: 'flex', flexDirection: 'column', gap: px(12)}}>
          {cards.map((c, i) => (
            <div key={i} style={{transform: `translateY(${i * -px(8)}px)`}}>
              <WalletCard theme={theme} category={c.title} badge={c.badge} accent={c.accent}>
                <div style={{height: px(12)}} />
              </WalletCard>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
