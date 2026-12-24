import React from 'react';
import type {QuizTheme} from '../../theme';
import {clamp01} from './clock';
import {refScale} from '../../theme';

/**
 * Optional, very faint bloom inside one UI surface (a banner, a pill). Nothing else gets it: no frame-wide layer.
 *
 * Off by default: `strength` 0 draws nothing. Above 0 the opacity is BLOOM_MAX x strength. Drop it as the LAST child of a
 * positioned surface: it fills that surface, reads the surface's own pixels with `backdrop-filter` (brightness and
 * contrast keep only the brightest, blur spreads them) and adds them back with `screen`. The glow stays inside the
 * surface's rounded rectangle (`radius`, reference units). Static: no motion, no flicker.
 * Unverified: needs Chromium's backdrop-filter + mix-blend-mode; not yet rendered.
 */
export const BLOOM_MAX = 0.3;
/** Keep roughly v > 0.69 (out = 2.16 v - 1.5). */
const BRIGHTNESS = 0.54;
const CONTRAST = 4;
const BLUR = 8; // reference units

export interface BloomLayerProps {
  theme: QuizTheme;
  /** 0..1, default 0 (off). */
  strength?: number;
  /** Corner radius of the surface, reference units. */
  radius?: number;
}

export const BloomLayer: React.FC<BloomLayerProps> = ({theme, strength = 0, radius = 0}) => {
  const s = clamp01(strength);
  if (s <= 0) return null;
  const u = refScale(theme.canvas);
  const f = `brightness(${BRIGHTNESS}) contrast(${CONTRAST}) blur(${BLUR * u}px)`;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: radius * u,
        pointerEvents: 'none',
        backdropFilter: f,
        WebkitBackdropFilter: f,
        mixBlendMode: 'screen',
        opacity: BLOOM_MAX * s,
      }}
    />
  );
};
