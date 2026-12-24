import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../theme';
import {SearchBar} from './SearchBar';
import {typedCharsAtSec, typingDurationSec} from './typing';

export type SearchStageProps = {
  theme: QuizTheme;
  searches: readonly string[];
  accent: string;
  startSec: number;
  secPerChar: number;
  gapSec: number;
  t: number;
};

export type SearchScheduleItem = {
  text: string;
  startSec: number;
  endSec: number;
};

export const scheduleSearches = (
  searches: readonly string[],
  startSec: number,
  secPerChar: number,
  gapSec: number,
): SearchScheduleItem[] => {
  const out: SearchScheduleItem[] = [];
  let cursor = startSec;
  for (const text of searches) {
    const dur = typingDurationSec(text, secPerChar);
    out.push({text, startSec: cursor, endSec: cursor + dur});
    cursor += dur + gapSec;
  }
  return out;
};

export const SearchStage: React.FC<SearchStageProps> = ({
  theme,
  searches,
  accent,
  startSec,
  secPerChar,
  gapSec,
  t,
}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const schedule = scheduleSearches(searches, startSec, secPerChar, gapSec);

  const activeIdx = schedule.findIndex((s) => t < s.endSec + gapSec * 0.5);
  const currentIdx = activeIdx === -1 ? schedule.length - 1 : activeIdx;
  const current = schedule[currentIdx];
  const typedCount = current ? typedCharsAtSec(t, current.startSec, current.text, secPerChar) : 0;
  const activeText = current ? current.text.slice(0, typedCount) : '';
  const completed = schedule.slice(0, currentIdx);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: px(16),
        width: px(880),
      }}
    >
      <SearchBar
        theme={theme}
        text={activeText}
        accent={accent}
        active={activeIdx !== -1}
        t={t}
      />

      {completed.length > 0 ? (
        <div
          style={{
            ...glassPanel(theme, 24, {depth: 0.7}),
            width: '100%',
            padding: `${px(12)}px ${px(20)}px`,
            display: 'flex',
            flexDirection: 'column',
            gap: px(10),
          }}
        >
          <span
            style={{
              ...textStyle(theme, 'caption'),
              color: theme.quiz.color.text.hint,
              textTransform: 'uppercase',
            }}
          >
            Recent Searches
          </span>
          {completed.map((item, i) => {
            const p = iosSpring(t - item.endSec, SPRING.SMOOTH);
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: px(12),
                  padding: `${px(6)}px ${px(4)}px`,
                  borderTop: i > 0 ? `1px solid ${theme.quiz.color.hairline}` : undefined,
                  opacity: Math.max(0, Math.min(1, p)),
                }}
              >
                <span style={{...textStyle(theme, 'caption'), color: accent}}>↺</span>
                <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.secondary}}>
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
