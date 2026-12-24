import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPRING, iosSpring} from '../../../kit/motion';
import type {Question, QuestionPhases} from '../../engine';
import {DidYouKnowCard, ScoreHud} from '../../components/hud';
import {TimerBar} from '../../components/question';
import {IosBackground, glassPanel, levelStyle, ref, textStyle, type QuizTheme} from '../../theme';
import {HintClue} from './HintClue';
import {SearchStage, scheduleSearches} from './SearchStage';
import {parseSearchHistoryData} from './types';
import {typingKeySoundSecs} from './typing';

export type SearchRoundProps = {
  theme: QuizTheme;
  question: Question;
  phases: QuestionPhases;
  totalQuestions: number;
  t?: number;
};

/** Compute all key-click sound timestamps (seconds on the scene clock) for a search round. */
export const searchRoundKeySoundSecs = (question: Question, typingStartSec: number): number[] => {
  const data = parseSearchHistoryData(question);
  const schedule = scheduleSearches(data.searches, typingStartSec, data.secPerChar, data.gapSec);
  return schedule.flatMap((item) => typingKeySoundSecs(item.startSec, item.text, data.secPerChar));
};

export const SearchRound: React.FC<SearchRoundProps> = ({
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

  const data = parseSearchHistoryData(question);
  const lvl = levelStyle(theme, question.level);
  const accent = lvl.accent;

  const typingStart = phases.read.from / fps;
  const timerStart = phases.timer.from / fps;
  const timerSec = Math.max(0.5, (phases.timer.to - phases.timer.from) / fps);
  const revealStart = phases.reveal.from / fps;
  const dykStart = phases.dyk ? phases.dyk.from / fps : Number.POSITIVE_INFINITY;
  const dykDur = phases.dyk ? (phases.dyk.to - phases.dyk.from) / fps : 0;

  const revealed = t >= revealStart;
  const revealSpring = revealed ? iosSpring(t - revealStart, SPRING.SNAPPY) : 0;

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
          padding: `${px(80)}px ${px(60)}px ${px(60)}px`,
        }}
      >
        <span
          style={{
            ...textStyle(theme, 'label'),
            color: theme.quiz.color.text.secondary,
            textTransform: 'uppercase',
            letterSpacing: px(2.5),
          }}
        >
          {question.prompt}
        </span>

        <SearchStage
          theme={theme}
          searches={data.searches}
          accent={accent}
          startSec={typingStart}
          secPerChar={data.secPerChar}
          gapSec={data.gapSec}
          t={t}
        />

        {data.hint ? (
          <HintClue
            theme={theme}
            hint={data.hint}
            emoji={data.hintEmoji}
            accent={accent}
            at={timerStart + timerSec * 0.45}
            t={t}
          />
        ) : null}

        {!revealed ? (
          <div style={{marginTop: px(8)}}>
            <TimerBar theme={theme} t={t} start={timerStart} duration={timerSec} accent={accent} width={640} />
          </div>
        ) : (
          <div
            style={{
              ...glassPanel(theme, 26, {accent: theme.quiz.color.positive}),
              padding: `${px(20)}px ${px(40)}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: px(6),
              opacity: Math.max(0, Math.min(1, revealSpring)),
              transform: `scale(${0.92 + 0.08 * revealSpring})`,
            }}
          >
            <span style={{...textStyle(theme, 'title'), color: theme.quiz.color.text.primary}}>
              {question.answer}
            </span>
            {data.subtitle ? (
              <span style={{...textStyle(theme, 'caption'), color: theme.quiz.color.text.secondary}}>
                {data.subtitle}
              </span>
            ) : null}
          </div>
        )}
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
          top={590}
          width={1000}
          label="Did you know"
        />
      ) : null}
    </AbsoluteFill>
  );
};
