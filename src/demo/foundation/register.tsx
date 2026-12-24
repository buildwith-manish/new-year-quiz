import React from 'react';
import {Composition} from 'remotion';
import {QUIZ_CANVAS, VARIANT_NAMES, createQuizTheme, type Orientation, type VariantName} from '../../quiz/theme';
import {KitFontGate} from '../../kit/tokens';
import {DEMO_CONTENT} from './episode';
import {FoundationScreen} from './FoundationScreen';

/** Props of a foundation composition. Remotion props are plain data: the theme is built from these inside the component. */
export interface FoundationProps {
  variant: VariantName;
  orientation: Orientation;
  level: number;
  [key: string]: unknown;
}

const FoundationComp: React.FC<FoundationProps> = ({variant, orientation, level}) => {
  const theme = createQuizTheme({variant, canvas: orientation});
  return (
    <KitFontGate>
      <FoundationScreen theme={theme} content={DEMO_CONTENT} level={level} />
    </KitFontGate>
  );
};

/** One composition per variant and orientation: Foundation-<variant> (2560x1440) and Foundation-<variant>-portrait (1440x2560), 60 fps, 3 s. */
export default function Register() {
  return (
    <>
      {VARIANT_NAMES.flatMap((variant) =>
        (['landscape', 'portrait'] as const).map((orientation) => (
          <Composition
            key={`${variant}-${orientation}`}
            id={`Foundation-${variant}${orientation === 'portrait' ? '-portrait' : ''}`}
            component={FoundationComp}
            width={QUIZ_CANVAS[orientation].width}
            height={QUIZ_CANVAS[orientation].height}
            fps={QUIZ_CANVAS[orientation].fps}
            durationInFrames={QUIZ_CANVAS[orientation].fps * 3}
            defaultProps={{variant, orientation, level: variant === 'base' ? 1 : 0}}
          />
        )),
      )}
    </>
  );
}
