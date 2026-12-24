import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {BonusWrapper, defaultPhaseTimes} from '../../quiz/bonus/shared';
import {EndScreen, Hook, LevelCard, Reminder, RulesSheet, ScoreCard, Scoreboard, Wipe} from '../../quiz/screens';
import type {QuizTheme} from '../../quiz/theme';
import {SCREENS_DEMO as D} from './episode';
import {textStyle} from '../../quiz/theme';

const DEMO_MANIFEST = {type: 'demo', phases: [{id: 'intro', sec: 0.8}, {id: 'play', sec: 1.4, timer: true}, {id: 'reveal', sec: 0.8}]};

export type ScreensPage = 'hook' | 'rules' | 'level' | 'score' | 'board' | 'reminder' | 'end' | 'wipe' | 'bonus';

/** One standard screen per page, each in every variant, played back to back. Pure function of the frame. */
export const ScreensDemo: React.FC<{theme: QuizTheme; page: ScreensPage}> = ({theme, page}) => {
  const frame = useCurrentFrame();
  const fps = theme.canvas.fps;
  const seg = D.seconds * fps;
  const local = frame % seg;
  const index = Math.min(1, Math.floor(frame / seg));
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={seg * 2}>
        {page === 'hook' ? <Hook theme={theme} frame={local} dur={D.seconds} level={0} variant={index === 0 ? 'lock' : 'title'} {...D.hook} facts={[...D.hook.facts]} /> : null}
        {page === 'rules' ? <RulesSheet theme={theme} frame={local} dur={D.seconds} level={1} variant={index === 0 ? 'sheet' : 'card'} {...D.rules} rows={[...D.rules.rows]} /> : null}
        {page === 'score' ? <ScoreCard theme={theme} frame={local} dur={D.seconds} level={1} variant={index === 0 ? 'rings' : 'bars'} {...D.score} levels={[...D.score.levels]} /> : null}
        {page === 'board' ? <Scoreboard theme={theme} frame={local} dur={D.seconds} level={1} variant={index === 0 ? 'rings' : 'list'} {...D.board} ranks={[...D.board.ranks]} levels={[...D.board.levels]} firstAt={0.4} stepSec={0.4} /> : null}
        {page === 'reminder' ? <Reminder theme={theme} frame={local} dur={D.seconds} level={1} variant={index === 0 ? 'pill' : 'banner'} backdrop {...D.reminder} /> : null}
        {page === 'end' ? <EndScreen theme={theme} frame={local} dur={D.seconds} level={1} variant={index === 0 ? 'cards' : 'headline'} {...D.end} lines={[...D.end.lines]} slotsAt={0.5} fadeSec={0.5} /> : null}
        {page === 'level' ? <LevelCard theme={theme} frame={local} dur={D.seconds} level={1} variant={index === 0 ? 'launch' : 'title'} {...D.level} /> : null}
        {page === 'wipe' ? <Wipe theme={theme} frame={local} dur={D.wipe.wipeSec} fromLevel={D.wipe.fromLevel} toLevel={D.wipe.toLevel} variant={index === 0 ? 'circle' : 'sweep'} /> : null}
        {page === 'bonus' ? (
          <BonusWrapper theme={theme} frame={local} level={1} label={D.bonus.label} condition={D.bonus.condition} backdrop
            round={{id: 'b1', index: 0, type: 'demo', afterQuestion: 'q1', data: {}, timings: {}, voice: {}}} manifest={DEMO_MANIFEST} phases={defaultPhaseTimes(DEMO_MANIFEST, {timings: {}})}
            countdown={(rem) => <span style={textStyle(theme, 'counter')}>{Math.ceil(rem)}</span>}>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={textStyle(theme, 'title')}>{D.bonus.mechanic}</span></div>
          </BonusWrapper>
        ) : null}
      </Sequence>
    </AbsoluteFill>
  );
};
