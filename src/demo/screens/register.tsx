import React from 'react';
import {Composition} from 'remotion';
import {KitFontGate} from '../../kit/tokens';
import {QUIZ_CANVAS, VARIANT_NAMES, createQuizTheme, type Orientation, type VariantName} from '../../quiz/theme';
import {ScreensDemo, type ScreensPage} from './ScreensDemo';
import {SCREENS_DEMO} from './episode';

export interface ScreensProps {
  variant: VariantName;
  orientation: Orientation;
  page: ScreensPage;
  [key: string]: unknown;
}

const Comp: React.FC<ScreensProps> = ({variant, orientation, page}) => (
  <KitFontGate>
    <ScreensDemo theme={createQuizTheme({variant, canvas: orientation})} page={page} />
  </KitFontGate>
);

/** Screens-<variant>-<page> (2560x1440) and ...-portrait (1440x2560), 60 fps, two variants of one screen back to back. */
export default function Register() {
  return (
    <>
      {VARIANT_NAMES.flatMap((variant) =>
        (['hook', 'rules', 'level', 'score', 'board', 'reminder', 'end', 'wipe', 'bonus'] as const).flatMap((page) =>
          (['landscape', 'portrait'] as const).map((orientation) => (
            <Composition
              key={`${variant}-${page}-${orientation}`}
              id={`Screens-${variant}-${page}${orientation === 'portrait' ? '-portrait' : ''}`}
              component={Comp}
              width={QUIZ_CANVAS[orientation].width}
              height={QUIZ_CANVAS[orientation].height}
              fps={QUIZ_CANVAS[orientation].fps}
              durationInFrames={QUIZ_CANVAS[orientation].fps * SCREENS_DEMO.seconds * 2}
              defaultProps={{variant, orientation, page}}
            />
          )),
        ),
      )}
    </>
  );
}
