import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Question, QuestionPhases} from '../../engine';
import {LivesPill, ScoreHud} from '../../components/hud';
import {TimerBar} from '../../components/question';
import {IosBackground, levelStyle, ref, textStyle, type QuizTheme} from '../../theme';
import {ExclusionChips} from './ExclusionChips';
import {ForbiddenRevealEngine} from './ForbiddenRevealEngine';
import {FORBIDDEN_LAYOUT} from './layout';
import {parseForbiddenAnswerData} from './types';

export type RoundSceneProps = {
  theme: QuizTheme;
  question: Question;
  phases: QuestionPhases;
  totalQuestions: number;
  t?: number;
};

export const RoundScene: React.FC<RoundSceneProps> = ({
  theme,
  question,
  phases,
  totalQuestions,
  t: tProp,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = tProp ?? frame / fps;
  const px = (n: number) => ref(theme.canvas, n);

  const data = parseForbiddenAnswerData(question);
  const lvl = levelStyle(theme, question.level);
  const accent = lvl.accent;

  const timerStart = phases.timer.from / fps;
  const timerSec = Math.max(0.5, (phases.timer.to - phases.timer.from) / fps);
  const revealStart = phases.reveal.from / fps;

  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} background={lvl.background} frame={frame} />
      <ScoreHud theme={theme} frame={frame} score={question.number - 1} total={totalQuestions} />
      <LivesPill theme={theme} frame={frame} count={data.hearts} label={`${data.hearts} HEARTS`} compact accent={accent} />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: px(24),
          padding: `${px(80)}px ${px(80)}px`,
        }}
      >
        <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary, textAlign: 'center'}}>
          {question.prompt}
        </span>

        <ExclusionChips theme={theme} exclusions={data.exclusions} />

        <ForbiddenRevealEngine
          theme={theme}
          answer={question.answer}
          accent={accent}
          revealStartSec={revealStart}
          t={t}
          resultNote={data.resultNote}
        />

        {t < revealStart ? (
          <TimerBar theme={theme} t={t} start={timerStart} duration={timerSec} accent={accent} width={FORBIDDEN_LAYOUT.timerWidth} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
