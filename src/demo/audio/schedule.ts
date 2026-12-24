import {cue, cuesFromMotion, enterEvents, noteForValue, sfxInfo, type Cue} from '../../kit/audio';
import {SPRING} from '../../kit/motion';
import type {AudioEpisode} from './episode';

export interface AudioSchedule {
  revealAt: number;
  warnAt: number;
  totalSeconds: number;
  /** One entry per countdown second: when it starts, the number shown, and whether it is in the warning phase. */
  beats: {at: number; remaining: number; warning: boolean}[];
  cues: Cue[];
}

const RISE_VARIANT = 1;

/** Picture and sound share these times. Pure. */
export const audioSchedule = (e: AudioEpisode): AudioSchedule => {
  const revealAt = e.countdownAt + e.countdownSeconds;
  const beats = Array.from({length: e.countdownSeconds}, (_, i) => {
    const remaining = e.countdownSeconds - i;
    return {at: e.countdownAt + i, remaining, warning: remaining <= e.warnSeconds};
  });
  const warnAt = beats.find((b) => b.warning)?.at ?? revealAt;
  const cues: Cue[] = [
    ...cuesFromMotion(enterEvents(e.introAt, SPRING.GENTLE), [{on: 'enter-start', play: 'whoosh-soft'}]),
    // Normal ticks use the seeded variants; warning ticks climb the pitched set.
    ...beats.map((b) => cue('tick', b.at, b.warning ? {note: noteForValue(e.warnSeconds - b.remaining, 0, e.warnSeconds)} : {})),
    ...(warnAt < revealAt ? [cue('soft-warn', warnAt)] : []),
    // The rise ends on the reveal, then the hit and the chime.
    cue('rise', revealAt - sfxInfo('rise', RISE_VARIANT).duration, {variant: RISE_VARIANT}),
    cue('impact-soft', revealAt),
    cue('chime-success', revealAt + 0.08),
  ];
  return {revealAt, warnAt, totalSeconds: revealAt + e.holdSeconds, beats, cues};
};
