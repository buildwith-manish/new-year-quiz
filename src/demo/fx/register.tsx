import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {KitFontGate} from '../../kit/tokens';
import {QUIZ_CANVAS, createQuizTheme, type Orientation, type VariantName} from '../../quiz/theme';
import {ChristmasDemo, FxDemo} from './FxDemo';
import {christmasDemoFrames, fxDemoFrames} from './episode';

export interface FxProps {
  variant: VariantName;
  orientation: Orientation;
  [key: string]: unknown;
}

const make = (Demo: typeof FxDemo | typeof ChristmasDemo): React.FC<FxProps> => {
  const Comp: React.FC<FxProps> = ({variant, orientation}) => {
    const frame = useCurrentFrame();
    const theme = createQuizTheme({variant, canvas: orientation});
    return (
      <KitFontGate>
        <Demo theme={theme} frame={frame} />
      </KitFontGate>
    );
  };
  return Comp;
};

const DEMOS = [
  {id: 'Fx-Effects', component: make(FxDemo), frames: fxDemoFrames, variant: 'base' as VariantName},
  {id: 'Fx-Christmas', component: make(ChristmasDemo), frames: christmasDemoFrames, variant: 'christmas' as VariantName},
] as const;

/** Fx-Effects (every fx component in turn), Fx-Christmas (the opt-in Christmas pack). Each also as `-portrait`. 60 fps. */
export default function Register() {
  return (
    <>
      {DEMOS.flatMap(({id, component, frames, variant}) =>
        (['landscape', 'portrait'] as const).map((orientation) => (
          <Composition
            key={`${id}-${orientation}`}
            id={`${id}${orientation === 'portrait' ? '-portrait' : ''}`}
            component={component}
            width={QUIZ_CANVAS[orientation].width}
            height={QUIZ_CANVAS[orientation].height}
            fps={QUIZ_CANVAS[orientation].fps}
            durationInFrames={frames(QUIZ_CANVAS[orientation].fps)}
            defaultProps={{variant, orientation}}
          />
        )),
      )}
    </>
  );
}
