import React from 'react';
import {Composition} from 'remotion';
import {buildTimeline, DEFAULT_FPS} from '../../engine';
import {QUIZ_CANVAS} from '../../theme';
import {REVEAL_MANIFEST, RevealEpisode} from './RevealEpisode';
import {SAMPLE_REVEAL_EPISODE} from './sample';

const sampleTimeline = buildTimeline(SAMPLE_REVEAL_EPISODE, {format: REVEAL_MANIFEST});

const RevealRegister: React.FC = () => (
  <Composition
    id="Format-Reveal-Preview"
    component={RevealEpisode}
    durationInFrames={Math.max(1, sampleTimeline.totalFrames)}
    fps={DEFAULT_FPS}
    width={QUIZ_CANVAS.landscape.width}
    height={QUIZ_CANVAS.landscape.height}
    defaultProps={{episode: SAMPLE_REVEAL_EPISODE}}
  />
);

export default RevealRegister;
