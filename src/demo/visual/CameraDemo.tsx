import React from 'react';
import {CameraRig} from '../../kit/camera';
import type {QuizTheme} from '../../quiz/theme';
import {CaptionPill, DemoScene} from './DemoScene';
import {CAMERA_TIMES, cameraKeyframes, cameraPhase} from './camera';
import {demoRects} from './rects';
import type {VisualContent} from './episode';

export const cameraDemoFrames = (fps: number): number => Math.round(CAMERA_TIMES.total * fps);

/** Push in, then punch in on the number panel, hold, release. A pure function of `frame`. */
export const CameraDemo: React.FC<{theme: QuizTheme; frame: number; content: VisualContent}> = ({theme, frame, content}) => {
  const keyframes = cameraKeyframes(theme.canvas, demoRects(theme).number);
  const phase = cameraPhase(frame / theme.canvas.fps);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <CameraRig frame={frame} theme={theme} keyframes={keyframes}>
        <DemoScene theme={theme} frame={frame} index={0} content={content} />
      </CameraRig>
      {phase && <CaptionPill theme={theme} text={content.captions[phase]} />}
    </div>
  );
};
