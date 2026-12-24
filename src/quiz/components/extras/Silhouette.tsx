/**
 * Silhouette: a silhouette tile built from simple SVG shapes. No art assets, no text. `shape` is a `SilhouetteShape`
 * (see silhouetteShapes.tsx) or the id of a registered one.
 */
import React from 'react';
import {glassPanel, ref} from '../../theme';
import {appear, timeOf} from './motion';
import {SILHOUETTE_SHAPES, type SilhouetteShape} from './silhouetteShapes';
import type {ExtraBase} from './types';

export interface SilhouetteProps extends Omit<ExtraBase, 'frame' | 'at'> {
  shape: SilhouetteShape | string;
  /** With `frame` the tile springs in from `at`; without, it is static. */
  frame?: number;
  at?: number;
  /** Tile side. */
  size?: number;
}

export const Silhouette: React.FC<SilhouetteProps> = ({theme, frame, at = 0, accent, shape, size = 240}) => {
  const def = typeof shape === 'string' ? SILHOUETTE_SHAPES[shape] : shape;
  if (!def) throw new Error(`Silhouette: unknown shape "${String(shape)}". Registered: ${Object.keys(SILHOUETTE_SHAPES).join(', ')}`);
  const t = frame === undefined ? undefined : timeOf(theme, frame);
  if (t !== undefined && t < at) return null;
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const innerW = size * 0.8;
  return (
    <div
      style={{
        ...glassPanel(theme, radius.card),
        width: r(size),
        height: r(size),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...(accent ? {background: `${accent}26`} : {}),
        ...(t === undefined ? {} : appear(theme, t, at)),
      }}
    >
      <svg viewBox={`0 0 ${def.w} ${def.h}`} width={r(innerW)} height={r((innerW * def.h) / def.w)}>
        {def.draw(color.text.primary)}
      </svg>
    </div>
  );
};
