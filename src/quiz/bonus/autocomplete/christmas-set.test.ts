import {describe, expect, it} from 'vitest';
import {parseBonusTypeManifest} from '../../engine';
import autocompleteJson from '../autocomplete/bonus.json';
import cleanUpJson from '../clean-up/bonus.json';
import controlCenterJson from '../control-center/bonus.json';
import countJson from '../count/bonus.json';
import doubleFeatureJson from '../double-feature/bonus.json';
import finaleJson from '../finale/bonus.json';
import focusJson from '../focus/bonus.json';
import oddOneOutJson from '../odd-one-out/bonus.json';
import speedJson from '../speed/bonus.json';
import spotlightJson from '../spotlight/bonus.json';

const ALL = [
  ['autocomplete', autocompleteJson],
  ['clean-up', cleanUpJson],
  ['control-center', controlCenterJson],
  ['count', countJson],
  ['double-feature', doubleFeatureJson],
  ['finale', finaleJson],
  ['focus', focusJson],
  ['odd-one-out', oddOneOutJson],
  ['speed', speedJson],
  ['spotlight', spotlightJson],
] as const;

describe('bonus: 9C set (10 generic rounds)', () => {
  it('validates all 10 bonus manifests with generic wording', () => {
    for (const [expected, raw] of ALL) {
      const m = parseBonusTypeManifest(raw);
      expect(m.type).toBe(expected);
      expect((m.description ?? '').toLowerCase()).not.toContain('christmas');
      expect((m.description ?? '').toLowerCase()).not.toContain('movie');
    }
  });
});
