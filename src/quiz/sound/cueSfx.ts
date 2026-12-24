/**
 * Turns the engine's `SoundCue[]` (kind + frame, see src/quiz/engine/cues.ts) into kit `Cue[]` (src/kit/audio/cues.ts),
 * i.e. which SFX family plays and when. One mapping for every format: a `SfxTheme` can retune which family plays for
 * a kind (e.g. a spookier `transition`), but nothing here is a video-specific literal (title, question, colour, ...).
 *
 * Countdown and reveal generalise the reference repos' hand-timed versions:
 * - `tick` plays a normal (seeded) variant; `urgentTick` plays the pitched set, climbing as `remaining` falls to 0
 *   within its segment (src/demo/audio/schedule.ts's "warning ticks climb the pitched set", nfl's rising countdown).
 * - `reveal` is three sounds, like nfl/gta6's reveal beat: `revealRise` timed to END on the reveal frame (a fixed
 *   variant, so the lead time is known before `resolveCues` picks the others), `revealHit` right on it, `revealChime`
 *   `revealChimeDelaySec` after.
 */
import {cue, isPitchedFamily, noteForValue, sfxInfo, type Cue, type PitchedFamily, type SfxFamily} from '../../kit/audio';
import type {SoundCue, SoundCueKind} from '../engine';

export type SfxTheme = {
  transition: SfxFamily;
  levelCard: SfxFamily;
  questionIn: SfxFamily;
  optionsIn: SfxFamily;
  timerStart: SfxFamily;
  timeUp: SfxFamily;
  dyk: SfxFamily;
  bonusIn: SfxFamily;
  scoreCard: SfxFamily;
  scoreboard: SfxFamily;
  outro: SfxFamily;
  endScreen: SfxFamily;
  /** Countdown ticks; a pitched family so `urgentTick` can climb. */
  tick: PitchedFamily;
  /** Reveal beat, in order: a lead-in that ends on the reveal frame, the hit on it, a chime after. */
  revealRise: SfxFamily;
  revealHit: SfxFamily;
  revealChime: SfxFamily;
  /** Seconds after the reveal frame that `revealChime` plays. Default 0.08. */
  revealChimeDelaySec: number;
};

export const DEFAULT_SFX_THEME: SfxTheme = {
  transition: 'whoosh-soft',
  levelCard: 'whoosh-fast',
  questionIn: 'pop',
  optionsIn: 'swipe',
  timerStart: 'tap',
  timeUp: 'tap',
  dyk: 'brand-chime',
  bonusIn: 'whoosh-fast',
  scoreCard: 'chime-success',
  scoreboard: 'brand-chime',
  outro: 'rise',
  endScreen: 'brand-chime',
  tick: 'tick',
  revealRise: 'rise',
  revealHit: 'impact-soft',
  revealChime: 'chime-success',
  revealChimeDelaySec: 0.08,
};

/** A plain `{kind: family}` entry: one cue of that family at the sound cue's time, no extra options. */
const SIMPLE: readonly (keyof SfxTheme & SoundCueKind)[] = [
  'transition',
  'levelCard',
  'questionIn',
  'optionsIn',
  'timerStart',
  'timeUp',
  'dyk',
  'bonusIn',
  'scoreCard',
  'scoreboard',
  'outro',
  'endScreen',
];

/** Variant forced on `revealRise` so its length (and so the lead time) is known before `resolveCues` runs. */
const REVEAL_RISE_VARIANT = 1;

/**
 * `SoundCue[]` -> kit `Cue[]`. Pure; the same cues in, the same cues out (variant/pan selection happens later, in
 * `resolveCues` / `CueTrack`, seeded).
 * @example <CueTrack cues={soundCuesToSfx(timeline.sounds, timeline.fps)} fps={timeline.fps} />
 */
export const soundCuesToSfx = (cues: readonly SoundCue[], fps: number, overrides: Partial<SfxTheme> = {}): Cue[] => {
  const theme: SfxTheme = {...DEFAULT_SFX_THEME, ...overrides};
  const simple = new Set<string>(SIMPLE);

  // Urgent ticks climb within their own countdown (segment): note 0 at the first urgentTick, 11 at the last.
  const urgentMax = new Map<number, number>();
  for (const c of cues) if (c.kind === 'urgentTick' && c.remaining !== undefined) urgentMax.set(c.segment, Math.max(urgentMax.get(c.segment) ?? 0, c.remaining));

  const out: Cue[] = [];
  for (const c of cues) {
    const at = c.frame / fps;
    if (simple.has(c.kind)) {
      out.push(cue(theme[c.kind as keyof SfxTheme] as SfxFamily, at));
      continue;
    }
    switch (c.kind) {
      case 'tick':
        out.push(cue(theme.tick, at));
        break;
      case 'urgentTick': {
        const max = urgentMax.get(c.segment) ?? c.remaining ?? 0;
        const note = isPitchedFamily(theme.tick) ? noteForValue(max - (c.remaining ?? 0), 0, Math.max(max, 1)) : undefined;
        out.push(cue(theme.tick, at, note === undefined ? {} : {note}));
        break;
      }
      case 'reveal': {
        const lead = sfxInfo(theme.revealRise, REVEAL_RISE_VARIANT).duration;
        out.push(cue(theme.revealRise, at - lead, {variant: REVEAL_RISE_VARIANT}));
        out.push(cue(theme.revealHit, at));
        out.push(cue(theme.revealChime, at + theme.revealChimeDelaySec));
        break;
      }
      default:
        // Exhaustive over SOUND_CUE_KINDS minus SIMPLE/tick/urgentTick/reveal; nothing left to add.
        break;
    }
  }
  return out.sort((a, b) => a.at - b.at);
};
