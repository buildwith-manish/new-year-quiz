import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {KitFontGate} from '../../kit/tokens';
import {QUIZ_CANVAS, createQuizTheme, type Orientation, type VariantName} from '../../quiz/theme';
import {CameraDemo, cameraDemoFrames} from './CameraDemo';
import {FinishDemo, finishDemoFrames} from './FinishDemo';
import {TransitionsDemo, transitionsDemoFrames} from './TransitionsDemo';
import {VISUAL_CONTENT} from './episode';

/** Props of a visual-demo composition (plain data; the theme is built inside from these). */
export interface VisualProps {
  variant: VariantName;
  orientation: Orientation;
  [key: string]: unknown;
}

type Scene = typeof CameraDemo;

const make = (Demo: Scene): React.FC<VisualProps> => {
  const Comp: React.FC<VisualProps> = ({variant, orientation}) => {
    const frame = useCurrentFrame();
    const theme = createQuizTheme({variant, canvas: orientation});
    return (
      <KitFontGate>
        <Demo theme={theme} frame={frame} content={VISUAL_CONTENT} />
      </KitFontGate>
    );
  };
  return Comp;
};

const DEMOS = [
  {id: 'Visual-Camera', component: make(CameraDemo), frames: cameraDemoFrames},
  {id: 'Visual-Transitions', component: make(TransitionsDemo), frames: transitionsDemoFrames},
  {id: 'Visual-Finish', component: make(FinishDemo), frames: finishDemoFrames},
] as const;

/** Visual-Camera (push in, punch in), Visual-Transitions (every kind), Visual-Finish (banding-safe split). Each also as `-portrait`. 60 fps. */
export default function Register() {
  return (
    <>
      {DEMOS.flatMap(({id, component, frames}) =>
        (['landscape', 'portrait'] as const).map((orientation) => (
          <Composition
            key={`${id}-${orientation}`}
            id={`${id}${orientation === 'portrait' ? '-portrait' : ''}`}
            component={component}
            width={QUIZ_CANVAS[orientation].width}
            height={QUIZ_CANVAS[orientation].height}
            fps={QUIZ_CANVAS[orientation].fps}
            durationInFrames={frames(QUIZ_CANVAS[orientation].fps)}
            defaultProps={{variant: 'base', orientation}}
          />
        )),
      )}
    </>
  );
}
