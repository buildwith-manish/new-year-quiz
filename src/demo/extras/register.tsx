import React from 'react';
import {Composition} from 'remotion';
import {QUIZ_CANVAS, VARIANT_NAMES, createQuizTheme, type VariantName} from '../../quiz/theme';
import {KitFontGate} from '../../kit/tokens';
import {EXTRAS_CONTENT} from './episode';
import {EXTRAS_PAGES, ExtrasScene, type ExtrasPage} from './ExtrasScene';

export interface ExtrasProps {
  variant: VariantName;
  page: ExtrasPage;
  [key: string]: unknown;
}

const ExtrasComp: React.FC<ExtrasProps> = ({variant, page}) => {
  const theme = createQuizTheme({variant, canvas: 'landscape'});
  return (
    <KitFontGate>
      <ExtrasScene theme={theme} content={EXTRAS_CONTENT} page={page} />
    </KitFontGate>
  );
};

/** One composition per variant and page: Extras-<variant>-<page> (2560x1440, 60 fps, 3 s). */
export default function Register() {
  return (
    <>
      {VARIANT_NAMES.flatMap((variant) =>
        EXTRAS_PAGES.map((page) => (
          <Composition
            key={`${variant}-${page}`}
            id={`Extras-${variant}-${page}`}
            component={ExtrasComp}
            width={QUIZ_CANVAS.landscape.width}
            height={QUIZ_CANVAS.landscape.height}
            fps={QUIZ_CANVAS.landscape.fps}
            durationInFrames={QUIZ_CANVAS.landscape.fps * 3}
            defaultProps={{variant, page}}
          />
        )),
      )}
    </>
  );
}
