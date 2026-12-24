import type {Episode} from '../../engine';
import type {EpisodeCopy, ParsedEpisode} from '../../engine/schema';

/**
 * The episode's on-screen text. Every word a video shows comes from here (the episode file's `copy`), never from a
 * component: the rules sheet, the rank names and ranges, the outro lines and the reminder.
 *
 * The engine's `Episode` type does not carry `copy` yet (`types.ts` belongs to the engine task), so it is read
 * through `ParsedEpisode`. See docs/progress/7.1.md.
 */
export const episodeCopy = (episode: Episode): EpisodeCopy => (episode as ParsedEpisode).copy ?? {};

/** The episode's copy, or an empty object when it has none. */
export const copyOf = episodeCopy;
