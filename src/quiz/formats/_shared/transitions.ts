import type {Segment} from '../../engine';
import type {TransitionKind} from '../../../kit/transitions';

/** How long a cut takes, seconds. */
export const TRANSITION_SEC = 0.55;

/**
 * The transition for the cut between two segments. Every kind comes from the motion kit and is a scene-to-scene
 * transition: the old scene leaves, the new one arrives.
 */
export const transitionKind = (from: Segment, to: Segment): TransitionKind => {
  const a = from.kind;
  const b = to.kind;
  if (b === 'question') return a === 'bonus' ? 'push' : 'zoomThrough';
  if (b === 'bonus') return 'zoomThrough';
  if (b === 'levelCard') return 'zoomThrough';
  if (b === 'scoreCard') return 'blurDissolve';
  if (b === 'scoreboard') return 'fadeThroughColor';
  if (b === 'outro') return 'blurDissolve';
  if (b === 'rules') return 'sheet';
  return 'blurDissolve';
};

/** One cut: where it starts, how long it takes and which transition it is. */
export type Cut = {from: number; duration: number; kind: TransitionKind};

/**
 * Every cut of a timeline, in order. A cut never takes longer than half of the segment it leaves or the one it
 * enters, so a short segment is never buried under its own transition.
 */
export const planCuts = (segments: readonly Segment[], fps: number): Cut[] => {
  const cuts: Cut[] = [];
  for (let i = 0; i < segments.length - 1; i++) {
    const a = segments[i];
    const b = segments[i + 1];
    const maxSec = Math.min(TRANSITION_SEC, (a.to - a.from) / fps / 2, (b.to - b.from) / fps / 2);
    cuts.push({from: b.from, duration: Math.max(1, Math.round(maxSec * fps)), kind: transitionKind(a, b)});
  }
  return cuts;
};
