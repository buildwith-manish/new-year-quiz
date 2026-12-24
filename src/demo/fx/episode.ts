/**
 * Demo content and timing for the fx demo. Demo data only: the components and the theme never contain any of it.
 * All times are seconds. `packs` is what an episode file would list to opt into season packs.
 */
export interface FxSlot {
  id: 'edge' | 'shake' | 'lowpower' | 'listening' | 'voice' | 'bloom';
  label: string;
}

export interface FxContent {
  level: number;
  card: string;
  slots: readonly FxSlot[];
  slotSeconds: number;
  /** Season packs the demo episode opts into (Fx-Christmas only). */
  packs: readonly string[];
  christmas: {label: string; seconds: number; bulbs: number; bonusEvery: number};
}

export const FX_CONTENT: FxContent = {
  level: 0,
  card: 'Demo card',
  slotSeconds: 3,
  slots: [
    {id: 'edge', label: 'Edge glow'},
    {id: 'shake', label: 'Shake'},
    {id: 'lowpower', label: 'Low power tint'},
    {id: 'listening', label: 'Listening glow'},
    {id: 'voice', label: 'Voice bars'},
    {id: 'bloom', label: 'Surface bloom'},
  ],
  packs: ['christmas'],
  christmas: {label: 'Christmas pack', seconds: 12, bulbs: 20, bonusEvery: 5},
};

export const fxDemoFrames = (fps: number): number => Math.round(FX_CONTENT.slots.length * FX_CONTENT.slotSeconds * fps);
export const christmasDemoFrames = (fps: number): number => Math.round(FX_CONTENT.christmas.seconds * fps);

/** Synthetic voice level for the voice-bars slot: 20 samples a second, a few syllables. Pure. */
export const demoVoiceLevels = (seconds: number): {rate: number; values: number[]} => {
  const rate = 20;
  return {rate, values: Array.from({length: Math.round(seconds * rate) + 1}, (_, i) => Math.abs(Math.sin(i / rate * 6.1)) * (0.55 + 0.45 * Math.sin(i / rate * 1.7)))};
};
