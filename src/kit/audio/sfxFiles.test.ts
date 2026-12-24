import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {PITCHED_FAMILIES, PITCHED_NOTES, SFX_FAMILIES, SFX_VARIANTS, allPitchedSfx, allSfx} from './families';

describe('sfx files', () => {
  it('has every family, variant and note in the manifest', () => {
    expect(allSfx()).toHaveLength(SFX_FAMILIES.length * SFX_VARIANTS);
    expect(allPitchedSfx()).toHaveLength(PITCHED_FAMILIES.length * PITCHED_NOTES);
  });
  it('has every listed file in public/', () => {
    const files = [...allSfx(), ...allPitchedSfx()].flatMap((s) => [s.file, ...s.pan.map((p) => s.file.replace(/\.wav$/, `@${p}.wav`))]);
    expect(files.filter((f) => !existsSync(join(__dirname, '../../../public', f)))).toEqual([]);
  });
});
