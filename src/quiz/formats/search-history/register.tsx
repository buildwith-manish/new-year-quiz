import React from 'react';
import {Composition} from 'remotion';
import {buildTimeline, DEFAULT_FPS} from '../../engine';
import {QUIZ_CANVAS} from '../../theme';
import {SAMPLE_SEARCH_HISTORY_EPISODE} from './sample';
import {SEARCH_HISTORY_MANIFEST, SearchHistoryEpisode} from './SearchHistoryEpisode';

const sampleTimeline = buildTimeline(SAMPLE_SEARCH_HISTORY_EPISODE, {format: SEARCH_HISTORY_MANIFEST});

const SearchHistoryRegister: React.FC = () => (
  <Composition
    id="Format-SearchHistory-Preview"
    component={SearchHistoryEpisode}
    durationInFrames={Math.max(1, sampleTimeline.totalFrames)}
    fps={DEFAULT_FPS}
    width={QUIZ_CANVAS.landscape.width}
    height={QUIZ_CANVAS.landscape.height}
    defaultProps={{episode: SAMPLE_SEARCH_HISTORY_EPISODE}}
  />
);

export default SearchHistoryRegister;
