import {describe, expect, it} from 'vitest';
import {parseBonusTypeManifest} from '../../engine';
import chainJson from '../chain-reaction/bonus.json';
import mindJson from '../mind-reader/bonus.json';
import oppJson from '../opposite-day/bonus.json';
import tripleJson from '../triple-lock/bonus.json';
import voiceJson from '../voice-only/bonus.json';

describe('bonus: 9D Dont Say set', () => {
  it('validates all 5 bonus manifests', () => {
    expect(parseBonusTypeManifest(mindJson).type).toBe('mind-reader');
    expect(parseBonusTypeManifest(tripleJson).type).toBe('triple-lock');
    expect(parseBonusTypeManifest(chainJson).type).toBe('chain-reaction');
    expect(parseBonusTypeManifest(oppJson).type).toBe('opposite-day');
    expect(parseBonusTypeManifest(voiceJson).type).toBe('voice-only');
  });
});
