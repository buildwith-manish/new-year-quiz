import React from 'react';
import {Finish} from '../../kit/finish';
import {ThemeProvider} from '../../kit/tokens';
import {ref, type QuizTheme} from '../../quiz/theme';
import {CaptionPill, DemoScene} from './DemoScene';
import {FINISH_SECONDS, type VisualContent} from './episode';

export const finishDemoFrames = (fps: number): number => Math.round(FINISH_SECONDS * fps);

/**
 * Banding check: the same scene twice, finished without dither (left half) and with the kit's `banding-safe` dither
 * (right half). The dark backdrop gradient is where 8-bit bands show. A pure function of `frame`: the dither noise is
 * seeded from the frame number.
 */
export const FinishDemo: React.FC<{theme: QuizTheme; frame: number; content: VisualContent}> = ({theme, frame, content}) => {
  const {width, height} = theme.canvas;
  const scene = <DemoScene theme={theme} frame={frame} index={0} content={content} />;
  const line = ref(theme.canvas, 2);
  return (
    <ThemeProvider theme={theme}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <Finish level="light" frame={frame} style={{position: 'absolute', inset: 0, width, height}}>{scene}</Finish>
        <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0 0 0 50%)'}}>
          <Finish level="light" dither="banding-safe" frame={frame} style={{position: 'absolute', inset: 0, width, height}}>{scene}</Finish>
        </div>
        <div style={{position: 'absolute', left: width / 2 - line / 2, top: 0, width: line, height, background: 'rgba(255,255,255,0.5)', zIndex: 90}} />
        <CaptionPill theme={theme} text={`${content.finish.off}  |  ${content.finish.on}`} />
      </div>
    </ThemeProvider>
  );
};
