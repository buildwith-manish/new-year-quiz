import React from 'react';
import {TRANSITION_KINDS, TransitionScene} from '../../kit/transitions';
import type {QuizTheme} from '../../quiz/theme';
import {CaptionPill, DemoScene} from './DemoScene';
import {TRANSITION_TIMING, type VisualContent} from './episode';

const segmentFrames = (fps: number): number => Math.round((TRANSITION_TIMING.hold + TRANSITION_TIMING.duration) * fps);

export const transitionsDemoFrames = (fps: number): number => TRANSITION_KINDS.length * segmentFrames(fps) + Math.round(TRANSITION_TIMING.tail * fps);

/** Which transition is running (or has just run) at `frame`, and the frame local to its segment. */
export const transitionSegment = (frame: number, fps: number): {index: number; local: number} => {
  const seg = segmentFrames(fps);
  const index = Math.min(TRANSITION_KINDS.length - 1, Math.max(0, Math.floor(frame / seg)));
  return {index, local: frame - index * seg};
};

/**
 * Every transition kind in turn, between two copies of the same scene layout (scene k and k + 1, with the number panel
 * flipped, so matchedGeometry and numberMorph have a rect to morph). Scenes depend only on their number and the global
 * frame, so the incoming scene of one segment is identical to the outgoing scene of the next. A pure function of `frame`.
 */
export const TransitionsDemo: React.FC<{theme: QuizTheme; frame: number; content: VisualContent}> = ({theme, frame, content}) => {
  const {index, local} = transitionSegment(frame, theme.canvas.fps);
  const kind = TRANSITION_KINDS[index];
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <TransitionScene
        frame={local}
        theme={theme}
        kind={kind}
        start={TRANSITION_TIMING.hold}
        duration={TRANSITION_TIMING.duration}
        motionBlur
        outgoing={<DemoScene theme={theme} frame={frame} index={index} content={content} />}
        incoming={<DemoScene theme={theme} frame={frame} index={index + 1} content={content} />}
      />
      <CaptionPill theme={theme} text={`${index + 1} / ${TRANSITION_KINDS.length}  ${kind}`} />
    </div>
  );
};
