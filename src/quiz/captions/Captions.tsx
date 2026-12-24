import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {glassPanel, ref, textStyle, type QuizTheme} from '../theme';

export type CaptionCue = {
  id?: string;
  startSec: number;
  endSec: number;
  text: string;
};

export type CaptionsProps = {
  theme: QuizTheme;
  cues: readonly CaptionCue[];
  /** Optional time override in seconds. */
  t?: number;
  /** Bottom offset in 1280x720 reference units (default 44). */
  bottom?: number;
};

export const activeCaptionAt = (cues: readonly CaptionCue[], t: number): CaptionCue | undefined =>
  cues.find((c) => t >= c.startSec && t < c.endSec);

export const Captions: React.FC<CaptionsProps> = ({theme, cues, t: tProp, bottom = 44}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = tProp ?? frame / fps;
  const active = activeCaptionAt(cues, t);
  if (!active) return null;

  const px = (n: number) => ref(theme.canvas, n);
  return (
    <div
      style={{
        position: 'absolute',
        left: px(120),
        right: px(120),
        bottom: px(bottom),
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          ...glassPanel(theme, 18, {depth: 0.5}),
          background: 'rgba(0,0,0,0.68)',
          padding: `${px(10)}px ${px(22)}px`,
          maxWidth: px(960),
          textAlign: 'center',
        }}
      >
        <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.primary}}>
          {active.text}
        </span>
      </div>
    </div>
  );
};
