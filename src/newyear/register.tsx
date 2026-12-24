import React from 'react';
import {Composition, Sequence} from 'remotion';
import {DURATION, FPS, NewYearThumbnail, NewYearVideo} from './Video';

const NewYearRegister: React.FC = () => (
  <>
    <Composition id="NewYearWYR" component={NewYearVideo} durationInFrames={DURATION} fps={FPS} width={2560} height={1440} />
    <Composition id="NewYearThumbnail" component={() => (
      <Sequence from={-60}><NewYearThumbnail /></Sequence>
    )} durationInFrames={1} fps={FPS} width={2560} height={1440} />
  </>
);

export default NewYearRegister;
