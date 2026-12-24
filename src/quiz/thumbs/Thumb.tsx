import React from 'react';
import {AbsoluteFill} from 'remotion';
import {IosBackground, createQuizTheme, glassPanel, levelStyle, ref, textStyle, type VariantName} from '../theme';

export type EpisodeThumbProps = {
  title: string;
  subtitle?: string;
  badge?: string;
  /** Optional 2–3 highlight tiles (e.g. emojis or short clues) rendered in glass cards. */
  tiles?: readonly string[];
  variant?: VariantName;
  level?: string | number;
};

/**
 * Episode thumbnail composed from real quiz kit components (IosBackground + glassPanel + textStyle).
 * Kept separate from `src/thumbnail` so the existing thumbnail workflow is untouched.
 */
export const EpisodeThumb: React.FC<EpisodeThumbProps> = ({
  title,
  subtitle,
  badge = 'QUIZ',
  tiles = ['🔥', '🐶'],
  variant = 'base',
  level = 0,
}) => {
  const theme = createQuizTheme({variant});
  const lvl = levelStyle(theme, level);
  const px = (n: number) => ref(theme.canvas, n);

  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={lvl.accent} background={lvl.background} />
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: px(28),
          padding: px(60),
        }}
      >
        <div
          style={{
            ...glassPanel(theme, 999, {accent: lvl.accent, depth: 0.5}),
            padding: `${px(8)}px ${px(24)}px`,
          }}
        >
          <span style={{...textStyle(theme, 'label'), color: lvl.accent, textTransform: 'uppercase'}}>{badge}</span>
        </div>

        <div style={{display: 'flex', gap: px(28)}}>
          {tiles.map((tile, i) => (
            <div
              key={i}
              style={{
                ...glassPanel(theme, 28, {accent: lvl.accent}),
                width: px(190),
                height: px(190),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{fontSize: px(96), lineHeight: 1}}>{tile}</span>
            </div>
          ))}
        </div>

        <span style={{...textStyle(theme, 'hero'), color: theme.quiz.color.text.primary, textAlign: 'center'}}>
          {title}
        </span>

        {subtitle ? (
          <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.secondary, textAlign: 'center'}}>
            {subtitle}
          </span>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
