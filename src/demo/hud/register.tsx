import React from 'react';
import {Composition} from 'remotion';
import {KitFontGate} from '../../kit/tokens';
import {QUIZ_CANVAS, VARIANT_NAMES, createQuizTheme, type Orientation, type VariantName} from '../../quiz/theme';
import {HudDemo} from './HudDemo';
import {HUD_DEMO} from './episode';

export interface HudProps {
  variant: VariantName;
  orientation: Orientation;
  level: number;
  [key: string]: unknown;
}

const HudComp: React.FC<HudProps> = ({variant, orientation, level}) => (
  <KitFontGate>
    <HudDemo theme={createQuizTheme({variant, canvas: orientation})} level={level} />
  </KitFontGate>
);

/** Hud-<variant> (2560x1440) and Hud-<variant>-portrait (1440x2560), 60 fps, 12 s. */
export default function Register() {
  return (
    <>
      {VARIANT_NAMES.flatMap((variant) =>
        (['landscape', 'portrait'] as const).map((orientation) => (
          <Composition
            key={`${variant}-${orientation}`}
            id={`Hud-${variant}${orientation === 'portrait' ? '-portrait' : ''}`}
            component={HudComp}
            width={QUIZ_CANVAS[orientation].width}
            height={QUIZ_CANVAS[orientation].height}
            fps={QUIZ_CANVAS[orientation].fps}
            durationInFrames={QUIZ_CANVAS[orientation].fps * HUD_DEMO.duration}
            defaultProps={{variant, orientation, level: 0}}
          />
        )),
      )}
    </>
  );
}
