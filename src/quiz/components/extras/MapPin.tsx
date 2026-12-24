import React from 'react';
import {ref} from '../../theme';
import {DroppedPin, PinLabel} from './pinParts';
import {PlainMap, type PlainMapProps} from './PlainMap';
import {timeOf} from './motion';
import type {ExtraBase} from './types';

export interface MapPinProps extends ExtraBase, Pick<PlainMapProps, 'seed' | 'roads' | 'towns'> {
  /** Pin tip position as fractions (0..1) of the box. */
  x: number;
  y: number;
  /** Optional label (slides in 0.2 s after `at`); the scene supplies the text. */
  label?: string;
  width?: number;
  height?: number;
}

/** A pin that drops on a plain map. Pin lands about 0.27 s after `at`, ripple follows, label from `at + 0.2`. */
export const MapPin: React.FC<MapPinProps> = ({theme, frame, at, accent, x, y, label, width = 733, height = 413, ...art}) => {
  const t = timeOf(theme, frame);
  const r = (n: number) => ref(theme.canvas, n);
  return (
    <PlainMap theme={theme} width={width} height={height} {...art}>
      <div style={{position: 'absolute', left: r(width * x), top: r(height * y), width: 0, height: 0}}>
        <DroppedPin theme={theme} t={t} at={at} color={accent} />
      </div>
      {label ? (
        <div style={{position: 'absolute', left: r(width * x + 33), top: r(height * y - 64)}}>
          <PinLabel theme={theme} t={t} text={label} at={at + 0.2} color={accent} />
        </div>
      ) : null}
    </PlainMap>
  );
};
