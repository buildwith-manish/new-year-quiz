import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {ref, textStyle, type QuizTheme} from '../../theme';

export type ResultBeatProps = {
  theme: QuizTheme;
  note: string;
  at: number;
  t: number;
};

export const ResultBeat: React.FC<ResultBeatProps> = ({theme, note, at, t}) => {
  if (t < at) return null;
  const px = (n: number) => ref(theme.canvas, n);
  const p = iosSpring(t - at, SPRING.SNAPPY);

  return (
    <div
      style={{
        opacity: Math.max(0, Math.min(1, p)),
        transform: `translateY(${(1 - p) * px(10)}px)`,
        ...textStyle(theme, 'body'),
        color: theme.quiz.color.alertSoft,
        textAlign: 'center',
      }}
    >
      {note}
    </div>
  );
};
