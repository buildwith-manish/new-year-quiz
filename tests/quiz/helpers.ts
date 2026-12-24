import {readFileSync, readdirSync, statSync, existsSync} from 'node:fs';
import {join, relative} from 'node:path';
import {bonusRegistryFrom, formatRegistryFrom, type ManifestContext} from '../../src/quiz/engine';

export const FIXTURES = join(__dirname, 'fixtures');
export const ROOT = join(__dirname, '..', '..');

/** A `require.context` stand-in over a folder: keys are `./a/b.json`, values the parsed JSON. */
export const fsContext = (dir: string, filter: RegExp): ManifestContext => {
  const keys: string[] = [];
  const walk = (d: string): void => {
    if (!existsSync(d)) return;
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else {
        const key = `./${relative(dir, p).split('\\').join('/')}`;
        if (filter.test(key)) keys.push(key);
      }
    }
  };
  walk(dir);
  const ctx = ((id: string) => JSON.parse(readFileSync(join(dir, id), 'utf8'))) as ManifestContext;
  ctx.keys = () => [...keys];
  return ctx;
};

export const fixtureFormats = () => formatRegistryFrom(fsContext(join(FIXTURES, 'formats'), /\.json$/), 'fixtures/formats');
export const fixtureBonus = () => bonusRegistryFrom(fsContext(join(FIXTURES, 'bonus'), /\.json$/), 'fixtures/bonus');

export const readJson = (p: string): any => JSON.parse(readFileSync(p, 'utf8'));
/** A fresh copy of the fixture episode, safe to mutate. */
export const fixtureEpisode = (): any => readJson(join(FIXTURES, 'episode.json'));

/** The message of the error `fn` throws. */
export const errorOf = (fn: () => unknown): string => {
  try {
    fn();
  } catch (e) {
    return (e as Error).message;
  }
  throw new Error('expected a throw');
};
