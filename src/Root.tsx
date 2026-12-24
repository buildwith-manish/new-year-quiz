import React from 'react';
import {Composition} from 'remotion';
import {DURATION, MovieQuiz} from './ny/Movie';
import {FPS} from './ny/theme';

export const Root: React.FC = () => <Composition id="MovieQuiz" component={MovieQuiz} durationInFrames={DURATION} fps={FPS} width={2560} height={1440} />;
