import React from 'react';
import type {QuizTheme} from '../theme';
import {FrameShimmer, Snow, Vignette, type FrameRing, type ShimmerConfig, type SnowConfig, type VignetteConfig} from './christmas';

export * from './christmas';

/** What a season pack draws. `backdrop` goes right after the wallpaper and BEFORE the content; `overlay` goes inside a slot's scene. */
export interface SeasonPackLayers {
  id: string;
  backdrop: React.FC<{theme: QuizTheme; frame?: number}>;
  overlay?: React.FC<{theme: QuizTheme; frame?: number}>;
}

/** Optional per-pack tuning from the episode file. Anything left out keeps the pack default. */
export interface ChristmasOptions {
  snow?: Partial<SnowConfig>;
  vignette?: Partial<VignetteConfig>;
  shimmer?: Partial<ShimmerConfig>;
  ring?: FrameRing;
}

const christmasPack = (o: ChristmasOptions = {}): SeasonPackLayers => ({
  id: 'christmas',
  backdrop: ({theme, frame}) =>
    React.createElement(React.Fragment, null, React.createElement(Snow, {theme, frame, config: o.snow}), React.createElement(Vignette, {theme, config: o.vignette})),
  overlay: ({theme, frame}) => React.createElement(FrameShimmer, {theme, frame, config: o.shimmer, ring: o.ring}),
});

/** Every pack an episode can opt into, by id. Adding a pack means adding a line here. */
export const SEASON_PACK_IDS = ['christmas'] as const;
export type SeasonPackId = (typeof SEASON_PACK_IDS)[number];

const didYouMean = (s: string): string => {
  const hit = SEASON_PACK_IDS.find((id) => id.startsWith(s.slice(0, 3).toLowerCase()));
  return hit ? ` Did you mean "${hit}"?` : '';
};

/**
 * Turns the pack ids an episode lists into layers. No ids (or undefined) means no pack: nothing is drawn.
 * An unknown id throws with the valid ids, so a typo in an episode file fails loudly instead of silently showing nothing.
 */
export const resolveSeasonPacks = (ids: readonly string[] | undefined, options?: {christmas?: ChristmasOptions}): SeasonPackLayers[] =>
  [...new Set(ids ?? [])].map((id) => {
    if (id === 'christmas') return christmasPack(options?.christmas);
    throw new Error(`resolveSeasonPacks: unknown season pack "${id}".${didYouMean(id)} Known: ${SEASON_PACK_IDS.join(', ')}`);
  });

/** Draws the backdrop layers of the packs an episode opted into (renders nothing without packs). */
export const SeasonBackdrop: React.FC<{theme: QuizTheme; packs?: readonly string[]; frame?: number; options?: {christmas?: ChristmasOptions}}> = ({theme, packs, frame, options}) =>
  React.createElement(React.Fragment, null, resolveSeasonPacks(packs, options).map((p) => React.createElement(p.backdrop, {key: p.id, theme, frame})));

/** Draws the overlay layers (frame shimmer) of the packs an episode opted into. */
export const SeasonOverlay: React.FC<{theme: QuizTheme; packs?: readonly string[]; frame?: number; options?: {christmas?: ChristmasOptions}}> = ({theme, packs, frame, options}) =>
  React.createElement(React.Fragment, null, resolveSeasonPacks(packs, options).map((p) => (p.overlay ? React.createElement(p.overlay, {key: p.id, theme, frame}) : null)));
