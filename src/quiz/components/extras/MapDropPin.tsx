import React from 'react';
import {ref} from '../../theme';
import {DroppedPin, PinLabel} from './pinParts';
import {PlainMap, type PlainMapProps} from './PlainMap';
import {timeOf} from './motion';
import type {ExtraBase} from './types';

export interface MapDropPinProps extends ExtraBase, Pick<PlainMapProps, 'seed' | 'roads' | 'towns'> {
  /** One label per pin (the scene supplies them), left to right. */
  labels: readonly string[];
  /** Index of the pin that gets knocked off. */
  wrongIndex: number;
  /** Second the wrong pin is knocked off (wiggle 0.2 s, then it falls). */
  dropAt: number;
  /** Seconds between the pins landing. Default: the theme's tight stagger. */
  stagger?: number;
  /** Pin tip positions as fractions of the box. Default: spread left to right, alternating high and low. */
  spots?: ReadonlyArray<readonly [number, number]>;
  width?: number;
  height?: number;
}

/** Default spot of pin `i` of `n`: evenly across the middle 70% of the box (labels stay inside), alternating rows so they do not collide. */
export const defaultSpot = (i: number, n: number): readonly [number, number] => [0.15 + 0.7 * (n === 1 ? 0.5 : i / (n - 1)), i % 2 === 0 ? 0.54 : 0.34];

/**
 * Pins on a plain map land one after another; at `dropAt` the wrong one wiggles and falls off the map while its label
 * fades. The others stay. Pure function of the frame.
 */
export const MapDropPin: React.FC<MapDropPinProps> = ({theme, frame, at, accent, labels, wrongIndex, dropAt, stagger, spots, width = 1000, height = 467, ...art}) => {
  const t = timeOf(theme, frame);
  const r = (n: number) => ref(theme.canvas, n);
  const step = stagger ?? theme.motion.stagger.tight;
  return (
    <PlainMap theme={theme} width={width} height={height} {...art}>
      {labels.map((text, i) => {
        const [fx, fy] = spots?.[i] ?? defaultSpot(i, labels.length);
        const landAt = at + i * step;
        const wrong = i === wrongIndex;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: r(width * fx), top: r(height * fy), width: 0, height: 0}}>
              <DroppedPin theme={theme} t={t} at={landAt} color={accent} fallAt={wrong ? dropAt : undefined} />
            </div>
            <div style={{position: 'absolute', left: r(width * fx), top: r(height * fy + 13), transform: 'translateX(-50%)'}}>
              <PinLabel theme={theme} t={t} text={text} at={landAt + 0.2} color={accent} outAt={wrong ? dropAt + 0.2 : undefined} />
            </div>
          </React.Fragment>
        );
      })}
    </PlainMap>
  );
};
