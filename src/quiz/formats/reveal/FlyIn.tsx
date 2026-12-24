import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import {ref, type QuizTheme} from '../../theme';

export type FlyInProps = {
  theme: QuizTheme;
  t: number;
  at: number;
  fromY?: number;
  children: React.ReactNode;
};

export const FlyIn: React.FC<FlyInProps> = ({theme, t, at, fromY = 28, children}) => {
  const p = iosSpring(t - at, SPRING.SNAPPY);
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <div
      style={{
        opacity: Math.max(0, Math.min(1, p)),
        transform: `translateY(${(1 - p) * px(fromY)}px) scale(${0.92 + 0.08 * p})`,
      }}
    >
      {children}
    </div>
  );
};
