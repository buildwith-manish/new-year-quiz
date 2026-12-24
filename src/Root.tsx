import React from 'react';
import {Composition} from 'remotion';
import {DURATION, NewYearVideo} from './ny/Wyr';
import {FPS} from './ny/theme';

export const Root: React.FC = () => <Composition id="NewYearWYR" component={NewYearVideo} durationInFrames={DURATION} fps={FPS} width={2560} height={1440} />;
