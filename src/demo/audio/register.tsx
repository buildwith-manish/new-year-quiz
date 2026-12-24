import React from 'react';
import {Composition} from 'remotion';
import {KitFontGate} from '../../kit/tokens';
import {QUIZ_CANVAS, createQuizTheme} from '../../quiz/theme';
import {AudioDemoScreen} from './AudioDemoScreen';
import {DEMO_EPISODE} from './episode';
import {audioSchedule} from './schedule';

const canvas = QUIZ_CANVAS.landscape;

const AudioDemo: React.FC = () => (
  <KitFontGate>
    <AudioDemoScreen theme={createQuizTheme({variant: DEMO_EPISODE.variant, canvas: 'landscape'})} episode={DEMO_EPISODE} />
  </KitFontGate>
);

/** AudioDemo: tick, warning, reveal. 2560x1440 at 60 fps. */
export default function Register() {
  return (
    <Composition
      id="AudioDemo"
      component={AudioDemo}
      width={canvas.width}
      height={canvas.height}
      fps={canvas.fps}
      durationInFrames={Math.ceil(audioSchedule(DEMO_EPISODE).totalSeconds * canvas.fps)}
    />
  );
}
