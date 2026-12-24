import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LivesPill} from '../../components/hud';
import {IosBackground, glassPanel, ref, textStyle, type QuizTheme} from '../../theme';

export type HeartCheckInProps = {
  theme: QuizTheme;
  frame: number;
  heading: string;
  prompt: string;
  lives: number;
  maxLives?: number;
  accent: string;
};

export const HeartCheckIn: React.FC<HeartCheckInProps> = ({
  theme,
  frame,
  heading,
  prompt,
  lives,
  maxLives = 3,
  accent,
}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} frame={frame} />
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            ...glassPanel(theme, 32, {accent}),
            padding: `${px(40)}px ${px(56)}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: px(20),
          }}
        >
          <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>{heading}</span>
          <LivesPill theme={theme} frame={frame} count={lives} label={`${lives} / ${maxLives} HEARTS`} accent={accent} />
          <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.secondary}}>{prompt}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type CallbackBeatProps = {
  theme: QuizTheme;
  frame: number;
  heading: string;
  previousAnswer: string;
  accent: string;
};

export const CallbackBeat: React.FC<CallbackBeatProps> = ({theme, frame, heading, previousAnswer, accent}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} frame={frame} />
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            ...glassPanel(theme, 32, {accent}),
            padding: `${px(36)}px ${px(52)}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: px(14),
          }}
        >
          <span style={{...textStyle(theme, 'label'), color: accent, textTransform: 'uppercase'}}>{heading}</span>
          <span style={{...textStyle(theme, 'hero'), color: theme.quiz.color.text.primary}}>{previousAnswer}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
