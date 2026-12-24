import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPRING, iosSpring} from '../../../kit/motion';
import type {Question, QuestionPhases} from '../../engine';
import {DidYouKnowCard, ScoreHud} from '../../components/hud';
import {TimerBar} from '../../components/question';
import {IosBackground, glassPanel, levelStyle, ref, textStyle, type QuizTheme} from '../../theme';
import {CropMask} from './CropMask';
import {EmojiFill} from './EmojiFill';
import {FlyIn} from './FlyIn';
import {MiniMap} from './MiniMap';
import {PixelReveal} from './PixelReveal';
import {StateShape} from './StateShape';
import {getStateGeo, parseRevealData} from './types';

export type RevealRoundProps = {
  theme: QuizTheme;
  question: Question;
  phases: QuestionPhases;
  totalQuestions: number;
  t?: number;
};

export const RevealRound: React.FC<RevealRoundProps> = ({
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

  const data = parseRevealData(question);
  const stateGeo = data.state ? getStateGeo(data.state) : undefined;
  const shapePath = stateGeo?.shape ?? data.svgPath;
  const lvl = levelStyle(theme, question.level);
  const accent = lvl.accent;

  const timerStart = phases.timer.from / fps;
  const timerSec = Math.max(0.5, (phases.timer.to - phases.timer.from) / fps);
  const revealStart = phases.reveal.from / fps;
  const dykStart = phases.dyk ? phases.dyk.from / fps : Number.POSITIVE_INFINITY;
  const dykDur = phases.dyk ? (phases.dyk.to - phases.dyk.from) / fps : 0;

  const revealed = t >= revealStart;
  const revealSpring = revealed ? iosSpring(t - revealStart, SPRING.SNAPPY) : 0;
  const stageSize = px(340);

  const renderVisual = () => {
    if (data.mode === 'pixel') {
      if (stateGeo?.cells && !revealed) {
        const res = t - timerStart > timerSec * 0.5 ? 24 : 12;
        const cells = stateGeo.cells[String(res)] ?? stateGeo.cells['12'];
        return <PixelReveal cells={cells} resolution={res} size={stageSize} accent={accent} clarity={0} />;
      }
      if (shapePath && revealed) {
        return <StateShape path={shapePath} size={stageSize} fill={accent} />;
      }
      return (
        <PixelReveal
          imageSrc={data.imageSrc}
          size={stageSize}
          accent={accent}
          clarity={revealed ? 1 : Math.min(0.65, Math.max(0, (t - timerStart) / timerSec) * 0.65)}
        />
      );
    }

    const inner = shapePath ? (
      data.emojiFill ? (
        <EmojiFill path={shapePath} emoji={data.emojiFill} size={stageSize} clipId={`ef-${question.id}`} />
      ) : (
        <StateShape path={shapePath} size={stageSize} fill={revealed ? theme.quiz.color.positive : accent} />
      )
    ) : data.imageSrc ? (
      <img src={data.imageSrc} alt="" style={{width: stageSize, height: stageSize, objectFit: 'cover', borderRadius: px(24)}} />
    ) : null;

    if (data.mode === 'crop' && data.cropFocus) {
      return (
        <CropMask theme={theme} size={stageSize} revealProgress={revealSpring} focus={data.cropFocus}>
          {inner}
        </CropMask>
      );
    }
    return inner;
  };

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
        <span style={{...textStyle(theme, 'label'), color: theme.quiz.color.text.secondary, textTransform: 'uppercase'}}>
          {question.prompt}
        </span>

        <FlyIn theme={theme} t={t} at={0.1}>
          <div
            style={{
              ...glassPanel(theme, 32, {accent: revealed ? theme.quiz.color.positive : accent}),
              padding: px(28),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {renderVisual()}
          </div>
        </FlyIn>

        {!revealed ? (
          <TimerBar theme={theme} t={t} start={timerStart} duration={timerSec} accent={accent} width={580} />
        ) : (
          <div
            style={{
              ...glassPanel(theme, 24, {accent: theme.quiz.color.positive}),
              padding: `${px(16)}px ${px(36)}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: px(4),
              opacity: Math.max(0, Math.min(1, revealSpring)),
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

      {revealed && stateGeo && data.showMiniMap ? (
        <div style={{position: 'absolute', right: px(48), bottom: px(48), opacity: Math.max(0, Math.min(1, revealSpring))}}>
          <MiniMap theme={theme} highlightFips={stateGeo.fips} accent={theme.quiz.color.positive} />
        </div>
      ) : null}

      {question.didYouKnow && dykDur > 0 ? (
        <DidYouKnowCard
          theme={theme}
          frame={frame}
          text={question.didYouKnow}
          at={dykStart}
          dur={dykDur}
          outSec={0.35}
          accent={accent}
          left={120}
          top={595}
          width={820}
          label="Did you know"
        />
      ) : null}
    </AbsoluteFill>
  );
};
