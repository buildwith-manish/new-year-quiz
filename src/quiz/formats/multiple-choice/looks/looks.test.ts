import {describe, expect, it} from 'vitest';
import type {Question} from '../../../engine';
import {LOOK_COMPONENTS, LOOK_NAMES, resolveLookName} from './index';

const makeQ = (look?: string): Question => ({
  id: 'q1',
  index: 0,
  number: 1,
  numberInLevel: 1,
  level: 'easy',
  prompt: 'Test prompt',
  options: ['A', 'B', 'C', 'D'],
  answerIndex: 0,
  answer: 'A',
  voice: {intro: [], read: [], reveal: [], dyk: []},
  data: look ? {look} : undefined,
});

describe('multiple-choice looks', () => {
  it('registers all 5 app-style looks', () => {
    expect(LOOK_NAMES).toEqual(['messages', 'maps', 'photos', 'safari', 'control-center']);
    for (const name of LOOK_NAMES) {
      expect(typeof LOOK_COMPONENTS[name]).toBe('function');
      expect(resolveLookName(makeQ(name))).toBe(name);
    }
  });

  it('returns undefined for unknown or missing look', () => {
    expect(resolveLookName(makeQ())).toBeUndefined();
    expect(resolveLookName(makeQ('unknown'))).toBeUndefined();
  });
});
