import type {ComponentType} from 'react';
import type {BonusRound, BonusTypeManifest} from '../../engine';
import type {QuizTheme} from '../../theme';

/** One phase placed on the round's own clock: seconds from the start of the round. */
export type BonusPhaseTime = {from: number; to: number};
export type BonusPhaseTimes = Record<string, BonusPhaseTime>;

/**
 * What every bonus round component receives. The registry (`bonus.json`) names the type and its phases; the format
 * maps type -> component. Nothing about the round is written in the component: it reads `round.data`, whose keys the
 * manifest lists in `dataKeys`, and `round.title`.
 */
export type BonusRoundProps = {
  theme: QuizTheme;
  /** Local render frame, 0 at the start of the round. */
  frame: number;
  round: BonusRound;
  manifest: BonusTypeManifest;
  /** Phase id -> seconds on the round's clock, from the timeline (voice may have stretched voiced phases). */
  phases: BonusPhaseTimes;
  /** Level the round follows (id or 0-based index). */
  level: string | number;
};

/** A bonus round type's component. Pure function of its props. */
export type BonusRoundComponent = ComponentType<BonusRoundProps>;

/** Phase ids in manifest order. */
export const phaseOrder = (manifest: BonusTypeManifest): string[] => manifest.phases.map((p) => p.id);

/** Round length, seconds. */
export const roundDuration = (phases: BonusPhaseTimes): number => Object.values(phases).reduce((m, p) => Math.max(m, p.to), 0);

/** Phase active at `t` seconds (the last one after the end), or undefined for an empty round. */
export const phaseAtTime = (manifest: BonusTypeManifest, phases: BonusPhaseTimes, t: number): string | undefined => {
  const ids = phaseOrder(manifest).filter((id) => phases[id]);
  return ids.find((id) => t < phases[id].to) ?? ids[ids.length - 1];
};

/** 0..1 progress inside phase `id` at `t` seconds. */
export const phaseProgress = (phases: BonusPhaseTimes, id: string, t: number): number => {
  const p = phases[id];
  if (!p || p.to <= p.from) return t >= (p?.to ?? 0) ? 1 : 0;
  return Math.max(0, Math.min(1, (t - p.from) / (p.to - p.from)));
};

/** Place a manifest's phases on the round clock from per-phase seconds (`round.timings` over `phase.sec`), no voice. */
export const defaultPhaseTimes = (manifest: BonusTypeManifest, round: Pick<BonusRound, 'timings'>): BonusPhaseTimes => {
  const out: BonusPhaseTimes = {};
  let at = 0;
  for (const ph of manifest.phases) {
    const sec = round.timings[ph.id] ?? ph.sec;
    out[ph.id] = {from: at, to: at + sec};
    at += sec;
  }
  return out;
};

/** Convert timeline frame ranges (absolute) to the round's clock, given the round's first frame. */
export const phaseTimesFromFrames = (ranges: Record<string, {from: number; to: number}>, startFrame: number, fps: number): BonusPhaseTimes =>
  Object.fromEntries(Object.entries(ranges).map(([id, r]) => [id, {from: (r.from - startFrame) / fps, to: (r.to - startFrame) / fps}]));
