import React from 'react';

/** A silhouette drawer: paints simple SVG shapes in `fill` inside a `w` x `h` viewBox. Original art, primitives only. */
export interface SilhouetteShape {
  w: number;
  h: number;
  draw: (fill: string) => React.ReactNode;
}

/** Example shape (an alligator from rects, ellipses and polygons). A format adds its own shapes the same way. */
export const alligatorShape: SilhouetteShape = {
  w: 200,
  h: 120,
  draw: (fill) => (
    <g fill={fill}>
      <rect x="40" y="50" width="104" height="34" rx="17" />
      <polygon points="42,58 4,90 8,96 46,80" />
      <rect x="132" y="56" width="62" height="22" rx="10" />
      <circle cx="146" cy="52" r="8" />
      <rect x="56" y="78" width="14" height="22" rx="6" />
      <rect x="82" y="78" width="14" height="22" rx="6" />
      <rect x="108" y="78" width="14" height="22" rx="6" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <polygon key={k} points={`${54 + k * 15},50 ${61 + k * 15},38 ${68 + k * 15},50`} />
      ))}
    </g>
  ),
};

/** Registry of built-in shapes, by id. Formats pass their own `SilhouetteShape` to `Silhouette` for anything else. */
export const SILHOUETTE_SHAPES: Record<string, SilhouetteShape> = {alligator: alligatorShape};
