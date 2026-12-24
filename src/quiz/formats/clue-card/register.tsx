import React from 'react';
import {Composition} from 'remotion';
import {buildTimeline, DEFAULT_FPS} from '../../engine';
import {QUIZ_CANVAS} from '../../theme';
import {CLUE_CARD_MANIFEST, ClueCardEpisode} from './ClueCardEpisode';
import {SAMPLE_CLUE_CARD_EPISODE} from './sample';

const sampleTimeline = buildTimeline(SAMPLE_CLUE_CARD_EPISODE, {format: CLUE_CARD_MANIFEST});

const ClueCardRegister: React.FC = () => (
  <Composition
    id="Format-ClueCard-Preview"
    component={ClueCardEpisode}
    durationInFrames={Math.max(1, sampleTimeline.totalFrames)}
    fps={DEFAULT_FPS}
    width={QUIZ_CANVAS.landscape.width}
    height={QUIZ_CANVAS.landscape.height}
    defaultProps={{episode: SAMPLE_CLUE_CARD_EPISODE}}
  />
);

export default ClueCardRegister;
