import React from 'react';
import {Composition} from 'remotion';
import {KitFontGate} from '../../kit/tokens';
import {QUIZ_CANVAS, VARIANT_NAMES, createQuizTheme, type Orientation, type VariantName} from '../../quiz/theme';
import {DEMO} from './episode';
import {AnswersScreen, QuestionScreen, questionTimeline} from './QuestionDemo';

export interface QuestionDemoCompProps {
  variant: VariantName;
  orientation: Orientation;
  [key: string]: unknown;
}

const QuestionComp: React.FC<QuestionDemoCompProps> = ({variant, orientation}) => (
  <KitFontGate>
    <QuestionScreen theme={createQuizTheme({variant, canvas: orientation})} />
  </KitFontGate>
);

const AnswersComp: React.FC<QuestionDemoCompProps> = ({variant, orientation}) => (
  <KitFontGate>
    <AnswersScreen theme={createQuizTheme({variant, canvas: orientation})} />
  </KitFontGate>
);

/** Question-<variant> (timers, chips, reveal) and QuestionAnswers-<variant> (cards, picture, hint, clue reveal), landscape 2560x1440 at 60 fps; portrait ones end in -portrait. */
export default function Register() {
  const {revealStart} = questionTimeline(DEMO.timerSec);
  return (
    <>
      {VARIANT_NAMES.flatMap((variant) =>
        (['landscape', 'portrait'] as const).flatMap((orientation) => {
          const c = QUIZ_CANVAS[orientation];
          const sfx = orientation === 'portrait' ? '-portrait' : '';
          return [
            <Composition key={`q-${variant}-${orientation}`} id={`Question-${variant}${sfx}`} component={QuestionComp} width={c.width} height={c.height} fps={c.fps} durationInFrames={Math.ceil((revealStart + 3.5) * c.fps)} defaultProps={{variant, orientation}} />,
            <Composition key={`a-${variant}-${orientation}`} id={`QuestionAnswers-${variant}${sfx}`} component={AnswersComp} width={c.width} height={c.height} fps={c.fps} durationInFrames={Math.ceil(7 * c.fps)} defaultProps={{variant, orientation}} />,
          ];
        }),
      )}
    </>
  );
}
