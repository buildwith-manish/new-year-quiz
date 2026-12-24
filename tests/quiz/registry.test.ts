import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {bonusRegistry, bonusRegistryFrom, createRegistry, folderOf, formatRegistry, formatRegistryFrom, loadEpisode, subContext} from '../../src/quiz/engine';
import {ROOT, errorOf, fixtureBonus, fixtureEpisode, fixtureFormats, fsContext} from './helpers';

describe('registries', () => {
  it('discover one manifest per direct child folder', () => {
    expect(fixtureFormats().names()).toEqual(['classic', 'minimal']);
    expect(fixtureBonus().names()).toEqual(['emoji', 'search']); // emoji/nested/bonus.json is ignored
  });
  it('folderOf matches only direct children', () => {
    expect(folderOf('./nfl/format.json', 'format.json')).toBe('nfl');
    expect(folderOf('./nfl/x/format.json', 'format.json')).toBeUndefined();
    expect(folderOf('./nfl/formatXjson', 'format.json')).toBeUndefined();
  });
  it('require names what is registered', () => {
    expect(errorOf(() => fixtureFormats().require('nope'))).toBe('format registry: no "nope"; registered: classic, minimal');
  });
  it('rejects duplicates', () => {
    expect(errorOf(() => createRegistry('t', [{n: 'a'}, {n: 'a'}], (x) => x.n))).toContain('"a" is registered twice');
  });
  it('invalid manifests fail with their file path', () => {
    const ctx = Object.assign((() => ({name: 'other', variant: 'base'})) as any, {keys: () => ['./mine/format.json']});
    expect(errorOf(() => formatRegistryFrom(ctx))).toContain('src/quiz/formats/mine/format.json');
    const b = Object.assign((() => ({default: {type: 'q', phases: []}})) as any, {keys: () => ['./q/bonus.json']});
    expect(errorOf(() => bonusRegistryFrom(b))).toContain('bonus.phases: must not be empty');
  });
  it('subContext narrows a src/quiz-wide context to one folder', () => {
    const all = fsContext(join(__dirname, 'fixtures'), /^\.\/formats\/[^/]+\/format\.json$/);
    const sub = subContext(all, 'formats');
    expect(sub.keys()).toEqual(['./classic/format.json', './minimal/format.json']);
    expect(formatRegistryFrom(sub).names()).toEqual(['classic', 'minimal']);
  });
  it('outside webpack the discovered registries are empty, not broken', () => {
    expect(formatRegistry().names()).toEqual([]);
    expect(bonusRegistry().names()).toEqual([]);
  });
  it('every real manifest in the repo is valid', () => {
    expect(() => formatRegistryFrom(fsContext(join(ROOT, 'src/quiz/formats'), /^\.\/[^/]+\/format\.json$/))).not.toThrow();
    expect(() => bonusRegistryFrom(fsContext(join(ROOT, 'src/quiz/bonus'), /^\.\/[^/]+\/bonus\.json$/))).not.toThrow();
  });
});

describe('loadEpisode', () => {
  it('validates and builds in one step', () => {
    const {episode, format, timeline} = loadEpisode(fixtureEpisode(), {formats: fixtureFormats(), bonusTypes: fixtureBonus()});
    expect(format.name).toBe('classic');
    expect(episode.variant).toBe('nfl');
    expect(timeline.segments.length).toBeGreaterThan(0);
  });
});

/** Engine rules: pure (no randomness or clock), and imports only itself and src/quiz/theme. */
describe('engine source rules', () => {
  const dir = join(ROOT, 'src/quiz/engine');
  const files = readdirSync(dir).filter((f) => statSync(join(dir, f)).isFile());
  const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  it.each(files)('%s', (f) => {
    const src = strip(readFileSync(join(dir, f), 'utf8'));
    expect(src).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
    expect(src).not.toMatch(/from ['"]react|from ['"]remotion/);
    for (const m of src.matchAll(/from ['"]([^'"]+)['"]/g)) expect(m[1], `${f} imports ${m[1]}`).toMatch(/^\.\/|^\.\.\/theme\//);
  });
});
