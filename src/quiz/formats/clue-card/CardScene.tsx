import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Question, QuestionPhases} from '../../engine';
import {DidYouKnowCard, ScoreHud} from '../../components/hud';
import {TimerBar} from '../../components/question';
import {IosBackground, levelStyle, ref, type QuizTheme} from '../../theme';
import {CardRevealEngine} from './CardRevealEngine';
import {ClueStack} from './ClueStack';
import {clueRevealTimes} from './clueLayout';
import {parseClueCardData} from './types';
import {WalletCard} from './WalletCard';

export type CardSceneProps = {
  theme: QuizTheme;
  question: Question;
  phases: QuestionPhases;
  totalQuestions: number;
  t?: number;
};

export const CardScene: React.FC<CardSceneProps> = ({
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

  const data = parseClueCardData(question);
  const lvl = levelStyle(theme, question.level);
  const accent = data.cardAccent ?? lvl.accent;

  const timerStart = phases.timer.from / fps;
  const timerSec = Math.max(0.5, (phases.timer.to - phases.timer.from) / fps);
  const revealStart = phases.reveal.from / fps;
  const dykStart = phases.dyk ? phases.dyk.from / fps : Number.POSITIVE_INFINITY;
  const dykDur = phases.dyk ? (phases.dyk.to - phases.dyk.from) / fps : 0;

  const clueTimes = clueRevealTimes(data.clues.length, phases.read.from / fps, timerSec * 0.72);
  const revealed = t >= revealStart;

  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={accent} background={lvl.background} frame={frame} />
      <ScoreHud theme={theme} frame={frame} score={question.number - 1} total={totalQuestions} />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: px(24),
        }}
      >
        <WalletCard theme={theme} category={data.category} badge={data.badge ?? `#${question.number}`} accent={accent}>
          <ClueStack theme={theme} clues={data.clues} revealTimes={clueTimes} t={t} accent={accent} />
          <CardRevealEngine
            theme={theme}
            answer={question.answer}
            subtitle={data.subtitle}
            revealed={revealed}
            revealStartSec={revealStart}
            t={t}
          />
        </WalletCard>

        {!revealed ? (
          <TimerBar theme={theme} t={t} start={timerStart} duration={timerSec} accent={accent} width={760} />
        ) : null}
      </AbsoluteFill>

      {question.didYouKnow && dykDur > 0 ? (
        <DidYouKnowCard
          theme={theme}
          frame={frame}
          text={question.didYouKnow}
          at={dykStart}
          dur={dykDur}
          outSec={0.35}
          accent={accent}
          left={140}
          top={595}
          width={1000}
          label="Did you know"
        />
      ) : null}
    </AbsoluteFill>
  );
};
