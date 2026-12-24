import React from 'react';
import type {ComponentType, ReactNode} from 'react';
import {phaseAt, remainingSec, type Episode, type Range, type Segment} from '../../engine';
import type {EpisodeCopy} from '../../engine/schema';
import {phaseTimesFromFrames} from '../../bonus/shared';
import {EndScreen, Hook, LevelCard, Reminder, RulesSheet, ScoreCard, Scoreboard} from '../../screens';
import {levelStyle, type QuizTheme} from '../../theme';
import {bonusComponent} from './bonusCatalogue';
import {SharedRound} from './RoundScene';
import type {RoundProps} from './types';

/** Everything the segment screens need besides the segment itself. */
export type SegmentContext = {
  theme: QuizTheme;
  episode: Episode;
  /** The episode's on-screen text. */
  copy: EpisodeCopy;
  fps: number;
  /** The first level's id: the screens that do not belong to a level. */
  firstLevel: string;
  /** The format's own round scene. */
  renderRound?: ComponentType<RoundProps>;
};

/** The range of a phase, relative to the segment. */
const relative = (r: Range, from: number): Range => ({from: r.from - from, to: r.to - from});

/** The questions of a level. */
const questionsOf = (episode: Episode, levelId: string): number => episode.questions.filter((q) => q.level === levelId).length;

/** The levels played so far, with their question counts (the score card's rows and the scoreboard's rings). */
const levelsSoFar = (episode: Episode, upTo: number) =>
  episode.levels.slice(0, upTo + 1).map((l) => ({level: l.id, name: l.name, done: questionsOf(episode, l.id), total: questionsOf(episode, l.id)}));

/**
 * The screen of one segment. A pure function of the segment, the frame and the episode: every word comes from the
 * episode (its `copy` for the rules, the ranks and the outro), never from here.
 *
 * `exitHoldSec` keeps a screen alive for that many seconds past its segment, so the cut's transition (not a fade)
 * is what ends it.
 *
 * An unknown segment kind throws: a video never plays a blank segment.
 */
export const segmentView = (segment: Segment, frame: number, ctx: SegmentContext, exitHoldSec = 0): ReactNode => {
  const {theme, episode, copy, fps} = ctx;
  const dur = (segment.to - segment.from) / fps + exitHoldSec;

  // The engine has no reminder segment (the reminder is an overlay); a timeline that carries one is still played.
  if ((segment.kind as string) === 'reminder') {
    return (
      <Reminder
        theme={theme}
        frame={frame}
        dur={dur}
        level={ctx.firstLevel}
        variant={copy.reminder?.variant ?? 'pill'}
        text={copy.reminder?.text ?? ''}
        lead={copy.reminder?.lead}
      />
    );
  }

  switch (segment.kind) {
    case 'hook':
      return (
        <Hook
          theme={theme}
          frame={frame}
          dur={dur}
          level={ctx.firstLevel}
          variant="title"
          title={episode.title}
          subtitle={episode.subtitle}
          eyebrow={copy.hook?.eyebrow}
          facts={copy.hook?.facts}
        />
      );
    case 'rules':
      return (
        <RulesSheet
          theme={theme}
          frame={frame}
          dur={dur}
          level={ctx.firstLevel}
          heading={copy.rules?.heading ?? ''}
          eyebrow={copy.rules?.eyebrow}
          note={copy.rules?.note}
          rows={copy.rules?.rows ?? []}
        />
      );
    case 'levelCard':
      return (
        <LevelCard
          theme={theme}
          frame={frame}
          dur={dur}
          level={segment.level.id}
          variant="title"
          badge={String(segment.level.index + 1)}
          title={segment.level.name}
          subtitle={copy.levelCards?.[segment.level.id]?.subtitle}
        />
      );
    case 'question': {
      const absolute = segment.from + frame;
      const phases = {
        intro: relative(segment.phases.intro, segment.from),
        read: relative(segment.phases.read, segment.from),
        timer: relative(segment.phases.timer, segment.from),
        hold: relative(segment.phases.hold, segment.from),
        reveal: relative(segment.phases.reveal, segment.from),
        ...(segment.phases.dyk ? {dyk: relative(segment.phases.dyk, segment.from)} : {}),
      };
      const round: RoundProps = {
        theme,
        question: segment.question,
        level: segment.level.id,
        accent: levelStyle(theme, segment.level.id).accent,
        frame,
        dur,
        phase: phaseAt(segment, absolute)?.phase ?? 'intro',
        phases,
        timerSec: segment.timerSec,
        remaining: remainingSec(segment.phases.timer, absolute, fps),
        revealed: absolute >= segment.phases.reveal.from,
        totalQuestions: episode.questions.length,
        number: segment.question.number,
      };
      return ctx.renderRound ? <ctx.renderRound {...round} /> : <SharedRound {...round} />;
    }
    case 'bonus': {
      const Component = bonusComponent(segment.bonus.type);
      return (
        <Component
          theme={theme}
          frame={frame}
          round={segment.bonus}
          manifest={segment.manifest}
          phases={phaseTimesFromFrames(segment.phases, segment.from, fps)}
          level={segment.level.id}
        />
      );
    }
    case 'scoreCard': {
      const played = episode.questions.filter((q) => {
        const index = episode.levels.findIndex((l) => l.id === q.level);
        return index >= 0 && index <= segment.level.index;
      }).length;
      return (
        <ScoreCard
          theme={theme}
          frame={frame}
          dur={dur}
          level={segment.level.id}
          heading={copy.scoreCards?.[segment.level.id]?.heading ?? segment.level.name}
          line={copy.scoreCards?.[segment.level.id]?.line}
          played={played}
          total={episode.questions.length}
          levels={levelsSoFar(episode, segment.level.index)}
        />
      );
    }
    case 'scoreboard':
      return (
        <Scoreboard
          theme={theme}
          frame={frame}
          dur={dur}
          level={ctx.firstLevel}
          heading={copy.scoreboard?.heading}
          footer={copy.scoreboard?.footer}
          ranks={copy.scoreboard?.ranks ?? []}
          levels={levelsSoFar(episode, episode.levels.length - 1)}
        />
      );
    case 'outro':
      return (
        <EndScreen
          theme={theme}
          frame={frame}
          dur={dur}
          level={ctx.firstLevel}
          eyebrow={copy.outro?.eyebrow}
          headline={copy.outro?.headline ?? episode.title}
          lines={(copy.outro?.lines ?? []).map((l) => ({text: l.text, at: l.at ?? 0.4, ...(l.icon ? {icon: l.icon} : {})}))}
        />
      );
    default: {
      const unknown = segment as {kind: string};
      throw new Error(`shared player: unknown segment kind "${unknown.kind}". Known kinds: hook, rules, levelCard, question, bonus, scoreCard, scoreboard, outro, reminder.`);
    }
  }
};
