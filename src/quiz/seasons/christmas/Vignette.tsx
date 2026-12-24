import React from 'react';
import {rgba} from '../../../kit/tokens';
import type {QuizTheme} from '../../theme';

export interface VignetteConfig {
  /** Where the clear centre ends, % of the ellipse radius. */
  clearUntil: number;
  /** Darkness at the very edge, 0..1. */
  edgeAlpha: number;
  /** Centre of the ellipse, % of the frame. */
  cx: number;
  cy: number;
}

export const VIGNETTE_DEFAULTS: VignetteConfig = {clearUntil: 50, edgeAlpha: 0.45, cx: 50, cy: 50};

export const vignetteStyle = (theme: QuizTheme, config?: Partial<VignetteConfig>): React.CSSProperties => {
  const c = {...VIGNETTE_DEFAULTS, ...config};
  return {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    background: `radial-gradient(ellipse 78% 74% at ${c.cx}% ${c.cy}%, ${rgba(theme.quiz.color.black, 0)} ${c.clearUntil}%, ${rgba(theme.quiz.color.black, c.edgeAlpha)} 100%)`,
  };
};

/** A soft darkening toward the edges so the centre pulls forward. Pure CSS gradient: no blur filter. Draw it BEFORE the content. */
export const Vignette: React.FC<{theme: QuizTheme; config?: Partial<VignetteConfig>}> = ({theme, config}) => <div style={vignetteStyle(theme, config)} />;
