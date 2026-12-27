import React from 'react';
import {Composition, Still} from 'remotion';
import {Thumb} from './thumb/Thumb';
import {DURATION, NewYearVideo} from './ny/Wyr';
import {FPS} from './ny/theme';

export const Root: React.FC = () => (
  <>
    <Composition id="NewYearWYR" component={NewYearVideo} durationInFrames={DURATION} fps={FPS} width={2560} height={1440} />
    <Still id="WyrThumb" component={Thumb} width={1280} height={720} defaultProps={{title: ['WOULD YOU', 'RATHER?', ''] as [string, string, string], joiner: 'OR', images: ['thumbs/pizza.png', 'thumbs/sundae.png'] as [string, string]}} />
  </>
);
