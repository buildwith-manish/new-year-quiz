import {describe, expect, it} from 'vitest';
import {parseBonusTypeManifest} from '../../engine';
import bordersJson from '../borders/bonus.json';
import missingJson from '../missing/bonus.json';
import pickJson from '../pick-from-clue/bonus.json';
import whoJson from '../who-searched/bonus.json';

describe('bonus: map and search set (9B)', () => {
  it('validates all 4 bonus manifests', () => {
    expect(parseBonusTypeManifest(missingJson).type).toBe('missing');
    expect(parseBonusTypeManifest(bordersJson).type).toBe('borders');
    expect(parseBonusTypeManifest(pickJson).type).toBe('pick-from-clue');
    expect(parseBonusTypeManifest(whoJson).type).toBe('who-searched');
  });
});
