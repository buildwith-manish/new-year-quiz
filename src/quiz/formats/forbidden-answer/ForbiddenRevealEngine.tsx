import React from 'react';
import {SPRING, iosSpring} from '../../../kit/motion';
import type {QuizTheme} from '../../theme';
import {InkBubble} from './InkBubble';
import {ResultBeat} from './ResultBeat';

export type ForbiddenRevealEngineProps = {
  theme: QuizTheme;
  answer: string;
  accent: string;
  revealStartSec: number;
  t: number;
  resultNote?: string;
};

export const ForbiddenRevealEngine: React.FC<ForbiddenRevealEngineProps> = ({
  theme,
  answer,
  accent,
  revealStartSec,
  t,
  resultNote,
}) => {
  const revealProgress = t >= revealStartSec ? iosSpring(t - revealStartSec, SPRING.SNAPPY) : 0;
  return (
    <>
      <InkBubble theme={theme} answer={answer} revealProgress={revealProgress} accent={accent} t={t} />
      <ResultBeat
        theme={theme}
        note={resultNote ?? 'If you said this, lose a heart!'}
        at={revealStartSec + 0.55}
        t={t}
      />
    </>
  );
};
