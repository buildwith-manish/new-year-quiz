import React from 'react';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {Thumb} from './thumb/Thumb';
import {Composition, getStaticFiles, Still, staticFile} from 'remotion';
import {durationFor, MovieQuiz, VoiceLengths} from './ny/Movie';
import {FPS} from './ny/theme';

/** Measures every clip in public/voiceover, so the video stretches to fit them. */
const measureVoice = async (): Promise<VoiceLengths> => {
  const clips = getStaticFiles().filter((f) => /^voiceover\/.+\.(mp3|wav)$/i.test(f.name));
  const entries = await Promise.all(clips.map(async (f) => [f.name.replace(/^voiceover\/|\.\w+$/g, ''), await getAudioDurationInSeconds(staticFile(f.name))] as const));
  return Object.fromEntries(entries);
};

export const Root: React.FC = () => (
  <>
  <Still id="MovieThumb" component={Thumb} width={1280} height={720} defaultProps={{title: ['GUESS THE', 'MOVIE', ''] as [string, string, string], joiner: '+', images: ['thumbs/lion.png', 'thumbs/crown.png'] as [string, string]}} />
  <Composition id="MovieQuiz" component={MovieQuiz} durationInFrames={durationFor({})} fps={FPS} width={2560} height={1440}
    defaultProps={{voice: {} as VoiceLengths}}
    calculateMetadata={async () => {
      const voice = await measureVoice();
      return {durationInFrames: durationFor(voice), props: {voice}};
    }} />
  </>
);
