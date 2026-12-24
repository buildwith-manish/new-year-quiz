/**
 * PhotoGridTiles: a Photos-app style grid of placeholder tiles. No pictures: each tile is a deterministic gradient from
 * its `seed`. Tiles spring in one stagger apart, row by row. An optional `label` is drawn bottom-left (from the scene).
 */
import React from 'react';
import {ref, textStyle} from '../../theme';
import {staggerDelay} from '../../../kit/motion';
import {snap, timeOf} from './motion';
import {hash01} from './util';
import type {ExtraBase} from './types';

export interface PhotoTile {
  seed: string | number;
  label?: string;
}

export interface PhotoGridTilesProps extends ExtraBase {
  tiles: readonly PhotoTile[];
  cols?: number;
  /** Tile side. */
  tile?: number;
  gap?: number;
  /** Seconds between tiles entering. Default: the theme's tight stagger. */
  stagger?: number;
}

export const PhotoGridTiles: React.FC<PhotoGridTilesProps> = ({theme, frame, at, tiles, cols = 3, tile = 160, gap = 11, stagger}) => {
  const t = timeOf(theme, frame);
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const step = stagger ?? theme.motion.stagger.tight;
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${r(tile)}px)`, gap: r(gap)}}>
      {tiles.map((tl, i) => {
        const p = snap(t, at + staggerDelay(i, step));
        const h1 = Math.round(hash01(tl.seed, 1) * 360);
        const h2 = (h1 + 30 + Math.round(hash01(tl.seed, 2) * 60)) % 360;
        return (
          <div
            key={i}
            style={{
              width: r(tile),
              height: r(tile),
              borderRadius: r(radius.sm),
              position: 'relative',
              overflow: 'hidden',
              background: `linear-gradient(${Math.round(hash01(tl.seed, 3) * 360)}deg, hsl(${h1} 40% 34%), hsl(${h2} 45% 48%))`,
              border: `${r(1)}px solid ${color.hairline}`,
              boxSizing: 'border-box',
              opacity: Math.min(1, p),
              transform: `scale(${0.85 + 0.15 * p})`,
            }}
          >
            {tl.label ? <div style={{position: 'absolute', left: r(11), bottom: r(8), ...textStyle(theme, 'caption')}}>{tl.label}</div> : null}
          </div>
        );
      })}
    </div>
  );
};
