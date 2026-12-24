import React from 'react';
import {Still} from 'remotion';
import {EpisodeThumb} from './Thumb';

const EpisodeThumbsRegister: React.FC = () => (
  <Still
    id="EpisodeThumb-Sample"
    component={EpisodeThumb}
    width={1280}
    height={720}
    defaultProps={{
      title: 'Guess From the Clues',
      subtitle: 'Can you beat all 3 levels?',
      badge: 'NEW EPISODE',
      tiles: ['🔥', '🐶', '🎬'],
      variant: 'base',
    }}
  />
);

export default EpisodeThumbsRegister;
