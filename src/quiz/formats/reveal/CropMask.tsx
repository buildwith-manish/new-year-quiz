import React from 'react';
import {ref, type QuizTheme} from '../../theme';

export type CropMaskProps = {
  theme: QuizTheme;
  size: number;
  /** 0 = tightly cropped, 1 = full uncropped view. */
  revealProgress: number;
  focus: {x: number; y: number; zoom: number};
  children: React.ReactNode;
};

export const CropMask: React.FC<CropMaskProps> = ({theme, size, revealProgress, focus, children}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const k = Math.max(0, Math.min(1, revealProgress));
  const scale = focus.zoom + (1 - focus.zoom) * k;
  const originX = `${Math.round(focus.x * 100)}%`;
  const originY = `${Math.round(focus.y * 100)}%`;

  return (
    <div
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        borderRadius: px(28),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: `${originX} ${originY}`,
          transform: `scale(${scale})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    </div>
  );
};
