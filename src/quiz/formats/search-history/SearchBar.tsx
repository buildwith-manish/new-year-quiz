import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';

export type SearchBarProps = {
  theme: QuizTheme;
  text: string;
  accent: string;
  /** Whether the caret is actively blinking. */
  active: boolean;
  /** Current time in seconds (for deterministic caret blink). */
  t: number;
};

export const SearchBar: React.FC<SearchBarProps> = ({theme, text, accent, active, t}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const caretOn = active && Math.floor(t * 2) % 2 === 0;

  return (
    <div
      style={{
        ...glassPanel(theme, 26, {accent: active ? accent : undefined}),
        width: px(880),
        minHeight: px(74),
        padding: `${px(16)}px ${px(24)}px`,
        display: 'flex',
        alignItems: 'center',
        gap: px(16),
      }}
    >
      <svg width={px(26)} height={px(26)} viewBox="0 0 24 24" fill="none" style={{flexShrink: 0}}>
        <circle cx="11" cy="11" r="7" stroke={accent} strokeWidth="2.4" />
        <path d="M16.5 16.5 L21 21" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <div
        style={{
          ...textStyle(theme, 'body'),
          color: theme.quiz.color.text.primary,
          display: 'flex',
          alignItems: 'center',
          minHeight: px(36),
          whiteSpace: 'pre-wrap',
        }}
      >
        <span>{text}</span>
        {active ? (
          <span
            style={{
              display: 'inline-block',
              width: px(3),
              height: px(30),
              marginLeft: px(3),
              borderRadius: px(2),
              background: accent,
              opacity: caretOn ? 1 : 0.15,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
