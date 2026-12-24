import {bonusRegistry, buildTimeline, type BonusTypeManifest, type Episode, type FormatManifest, type Registry, type Timeline} from '../../engine';
import {QUIZ_CANVAS} from '../../theme';
import {partTimeline, previewTimeline} from './timeline';

/** What a composition needs to know: the size, the frame rate and how long the episode is. */
export type EpisodeMetadata = {
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
};

/**
 * The episode's timeline. The bonus types come from the registry the bundle discovers, so a round of a registered
 * type plays and an unregistered one fails by name.
 */
export const episodeTimeline = (episode: Episode, format?: FormatManifest, bonusTypes?: Registry<BonusTypeManifest>): Timeline =>
  buildTimeline(episode, {format, bonusTypes: bonusTypes ?? bonusRegistry()});

const metadataOf = (tl: Timeline): EpisodeMetadata => ({
  durationInFrames: Math.max(1, tl.totalFrames),
  fps: tl.fps,
  width: QUIZ_CANVAS.landscape.width,
  height: QUIZ_CANVAS.landscape.height,
});

/**
 * The metadata of the whole episode. The duration comes from the episode's own timeline, never from a sample, so a
 * composition always matches the episode it is given.
 */
export const episodeMetadata = (episode: Episode, format?: FormatManifest, bonusTypes?: Registry<BonusTypeManifest>): EpisodeMetadata =>
  metadataOf(episodeTimeline(episode, format, bonusTypes));

/** The metadata of one part of the episode (the chunked render workflow). */
export const partMetadata = (episode: Episode, part: number, format?: FormatManifest, bonusTypes?: Registry<BonusTypeManifest>): EpisodeMetadata =>
  metadataOf(partTimeline(episodeTimeline(episode, format, bonusTypes), part));

/** The metadata of a short preview: the first `previewSec` seconds of the episode. */
export const previewMetadata = (episode: Episode, previewSec: number, format?: FormatManifest, bonusTypes?: Registry<BonusTypeManifest>): EpisodeMetadata =>
  metadataOf(previewTimeline(episodeTimeline(episode, format, bonusTypes), previewSec));

/** How many parts the episode is cut into (the engine's part rule). */
export const partCount = (episode: Episode, format?: FormatManifest, bonusTypes?: Registry<BonusTypeManifest>): number =>
  episodeTimeline(episode, format, bonusTypes).parts.length;
