import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {endScreenMarks, endSlots} from './EndScreen';
import {hookMarks} from './Hook';
import {countUp} from './Rings';
import {rankLitAt, scoreboardSettledAt} from './Scoreboard';
import {reminderMarks} from './Reminder';
import {createQuizTheme} from '../theme';
import {levelCardMarks} from './LevelCard';
import {SCREEN_OUT_SEC, exitSpring, screenPresence, springIn} from './shared';

describe('screen motion', () => {
  it('springs in from 0 to ~1', () => {
    expect(springIn(0, 0)).toBe(0);
    expect(springIn(-1, 0)).toBe(0);
    expect(springIn(3, 0)).toBeGreaterThan(0.99);
  });
  it('exit has not started before and has settled at dur', () => {
    expect(exitSpring(1, 3)).toBe(0);
    expect(exitSpring(3, 3)).toBeGreaterThan(0.99);
    expect(exitSpring(3 - SCREEN_OUT_SEC - 0.01, 3)).toBe(0);
  });
  it('presence is 0 at the end', () => {
    expect(screenPresence(3, 0, 3)).toBeLessThan(0.01);
    expect(screenPresence(1.5, 0, 3)).toBeGreaterThan(0.99);
  });
  it('is deterministic', () => {
    expect(springIn(0.37, 0.1)).toBe(springIn(0.37, 0.1));
  });
});

describe('beats', () => {
  it('hook title waits for the lock banner only in the lock variant', () => {
    expect(hookMarks(1, 'lock').title).toBe(1);
    expect(hookMarks(1, 'title').title).toBe(0);
  });
  it('level card exit tracks the length', () => {
    expect(levelCardMarks(4).exit).toBe(3.5);
    expect(levelCardMarks(0.2).exit).toBe(0);
  });
});

describe('part 2 beats and helpers', () => {
  it('counts up from 0 to the target', () => {
    expect(countUp(0, 1, 20)).toBe(0);
    expect(countUp(5, 1, 20)).toBe(20);
    expect(countUp(0.5, 1, 20)).toBeGreaterThan(0);
  });
  it('lights the lowest tier first and the best last', () => {
    expect(rankLitAt(4, 5)).toBeLessThan(rankLitAt(0, 5));
    expect(rankLitAt(0, 5, 1, 1)).toBe(5);
    expect(scoreboardSettledAt(5, 1, 1)).toBeGreaterThan(rankLitAt(0, 5, 1, 1));
  });
  it('reminder exits before the end and fade starts before dur', () => {
    expect(reminderMarks(3).out).toBeLessThan(3);
    expect(endScreenMarks(10, 1)).toEqual({fade: 9, end: 10});
  });
  it('end-screen slots stay in the bottom half in both orientations', () => {
    for (const orientation of ['landscape', 'portrait'] as const) {
      const theme = createQuizTheme({variant: 'base', canvas: orientation});
      const h = orientation === 'landscape' ? 720 : 1280;
      const s = endSlots(theme);
      for (const b of [s.videoLeft, s.videoRight, s.subscribe]) {
        expect(b.y).toBeGreaterThanOrEqual(h / 2);
        expect(b.y + b.h).toBeLessThanOrEqual(h);
      }
    }
  });
});

describe('purity and no hard-coded content', () => {
  const dir = __dirname;
  const files = readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts'));
  it.each(files)('%s has no randomness, clock or colour literal', (f) => {
    const src = readFileSync(join(dir, f), 'utf8');
    expect(src).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});

describe('wipe and slot transition', () => {
  it('wipe progress is 0 at the start and 1 at dur', async () => {
    const {wipeProgress, wipeClip} = await import('./Wipe');
    expect(wipeProgress(0, 1.6)).toBe(0);
    expect(wipeProgress(1.6, 1.6)).toBe(1);
    expect(wipeClip('circle', 0)).toBe('circle(0% at 50% 50%)');
    expect(wipeClip('curtain', 1)).toBe('inset(0 0% 0 0%)');
  });
  it('slot exit starts before the end', async () => {
    const {slotTransitionCue} = await import('./SlotTransition');
    expect(slotTransitionCue(4)).toBe(3.7);
  });
});
