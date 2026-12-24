import React from 'react';
import {Composition} from 'remotion';
import {buildTimeline, DEFAULT_FPS} from '../../engine';
import {QUIZ_CANVAS} from '../../theme';
import {FORBIDDEN_ANSWER_MANIFEST, ForbiddenAnswerEpisode} from './ForbiddenAnswerEpisode';
import {SAMPLE_FORBIDDEN_ANSWER_EPISODE} from './sample';

const sampleTimeline = buildTimeline(SAMPLE_FORBIDDEN_ANSWER_EPISODE, {format: FORBIDDEN_ANSWER_MANIFEST});

const ForbiddenAnswerRegister: React.FC = () => (
  <Composition
    id="Format-ForbiddenAnswer-Preview"
    component={ForbiddenAnswerEpisode}
    durationInFrames={Math.max(1, sampleTimeline.totalFrames)}
    fps={DEFAULT_FPS}
    width={QUIZ_CANVAS.landscape.width}
    height={QUIZ_CANVAS.landscape.height}
    defaultProps={{episode: SAMPLE_FORBIDDEN_ANSWER_EPISODE}}
  />
);

export default ForbiddenAnswerRegister;
