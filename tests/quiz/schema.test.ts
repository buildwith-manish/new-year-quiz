import {describe, expect, it} from 'vitest';
import {EpisodeError, parseBonusTypeManifest, parseEpisode, parseFormatManifest, parseSeasonPack} from '../../src/quiz/engine';
import {errorOf, fixtureBonus, fixtureEpisode, fixtureFormats} from './helpers';

const opts = () => ({formats: fixtureFormats(), bonusTypes: fixtureBonus()});

describe('parseEpisode: valid file', () => {
  const ep = parseEpisode(fixtureEpisode(), opts());

  it('takes the variant from the format', () => {
    expect(ep.variant).toBe('nfl');
  });
  it('resolves answers to option indexes and text', () => {
    expect(ep.questions[0]).toMatchObject({answerIndex: 2, answer: 'C'});
    expect(ep.questions[1]).toMatchObject({answerIndex: 3, answer: 'D'});
    expect(ep.questions[3]).toMatchObject({answer: 'Word'});
    expect(ep.questions[3].answerIndex).toBeUndefined();
  });
  it('numbers questions in the episode and in their level', () => {
    expect(ep.questions.map((q) => [q.number, q.numberInLevel])).toEqual([
      [1, 1],
      [2, 2],
      [3, 1],
      [4, 2],
      [5, 1],
    ]);
  });
  it('normalises voice slots to lists', () => {
    expect(ep.questions[0].voice).toEqual({intro: [], read: [], reveal: [], dyk: []});
    expect(ep.voice.hook).toEqual([]);
  });
  it('accepts a single clip or a list', () => {
    const raw = fixtureEpisode();
    raw.voice = {hook: {id: 'h', sec: 2}, outro: [{id: 'o1', sec: 1}, {id: 'o2', sec: 2}]};
    const e = parseEpisode(raw, opts());
    expect(e.voice.hook).toEqual([{id: 'h', sec: 2}]);
    expect(e.voice.outro).toHaveLength(2);
  });
  it('an explicit variant overrides the format', () => {
    expect(parseEpisode({...fixtureEpisode(), variant: 'christmas'}, opts()).variant).toBe('christmas');
  });
  it('works without registries when the variant is given', () => {
    const raw = fixtureEpisode();
    delete raw.bonus;
    expect(parseEpisode({...raw, variant: 'base'}).format).toBe('classic');
  });
});

describe('parseEpisode: errors', () => {
  it('collects every problem with its path in one error', () => {
    const raw = fixtureEpisode();
    raw.titel = 'typo';
    delete raw.title;
    raw.questions[0].answer = 9;
    raw.questions[1].level = 'esay';
    raw.questions[2].options = ['Yes'];
    raw.levels[1].accent = 'red';
    let err: unknown;
    try {
      parseEpisode(raw, opts());
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(EpisodeError);
    const paths = (err as EpisodeError).issues.map((i) => i.path);
    expect(paths).toEqual(
      expect.arrayContaining([
        'episode.titel',
        'episode.title',
        'episode.questions[0].answer',
        'episode.questions[1].level',
        'episode.questions[2].options',
        'episode.levels[1].accent',
      ]),
    );
    const msg = (err as Error).message;
    expect(msg).toContain('episode.titel: unknown key (did you mean "title"?)');
    expect(msg).toContain('episode.questions[0].answer: must be an option index 0..3, got 9');
    expect(msg).toContain('no level "esay" (did you mean "easy"?)');
  });
  it('names the source file in the heading', () => {
    expect(errorOf(() => parseEpisode({}, {source: 'formats/x/ep1.json'}))).toMatch(/^formats\/x\/ep1\.json: \d+ problems/);
  });
  it('rejects a non-object and a wrong schema version', () => {
    expect(errorOf(() => parseEpisode([]))).toContain('episode: must be an object, got array');
    expect(errorOf(() => parseEpisode({...fixtureEpisode(), schema: 2}, opts()))).toContain('episode.schema: must be 1, got 2');
  });
  it('rejects unknown formats and variants with hints', () => {
    expect(errorOf(() => parseEpisode({...fixtureEpisode(), format: 'clasic'}, opts()))).toContain('no format "clasic" (did you mean "classic"?)');
    expect(errorOf(() => parseEpisode({...fixtureEpisode(), variant: 'nfI'}, opts()))).toContain('unknown theme variant "nfI" (did you mean "nfl"?)');
  });
  it('requires a variant when there is no format registry', () => {
    const raw = fixtureEpisode();
    delete raw.bonus;
    expect(errorOf(() => parseEpisode(raw))).toContain('episode.variant: is required');
  });
  it('rejects duplicate ids', () => {
    const raw = fixtureEpisode();
    raw.questions[1].id = 'q1';
    raw.levels[2].id = 'easy';
    const msg = errorOf(() => parseEpisode(raw, opts()));
    expect(msg).toContain('episode.questions[1].id: duplicate question id "q1" (first at episode.questions[0].id)');
    expect(msg).toContain('duplicate level id "easy"');
  });
  it('requires each level to be one block, in level order, and not empty', () => {
    const split = fixtureEpisode();
    split.questions[2].level = 'easy'; // easy, easy, easy, medium, hard: fine
    expect(() => parseEpisode(split, opts())).not.toThrow();
    const back = fixtureEpisode();
    back.questions[4].level = 'easy'; // easy easy medium medium easy
    expect(errorOf(() => parseEpisode(back, opts()))).toContain('level "easy" already ended');
    const order = fixtureEpisode();
    order.levels = [order.levels[1], order.levels[0], order.levels[2]];
    expect(errorOf(() => parseEpisode(order, opts()))).toContain('questions must follow the level order');
    const empty = fixtureEpisode();
    empty.levels.push({id: 'expert', name: 'Expert'});
    expect(errorOf(() => parseEpisode(empty, opts()))).toContain('level "expert" has no questions');
  });
  it('checks answers given as text and option lists', () => {
    const raw = fixtureEpisode();
    raw.questions[0].answer = 'c';
    raw.questions[1].options = ['A', 'A', 'B'];
    raw.questions[1].answer = 'B';
    raw.questions[4].answer = undefined;
    const msg = errorOf(() => parseEpisode(raw, opts()));
    expect(msg).toContain('"c" is not one of the options (did you mean "C"?)');
    expect(msg).toContain('duplicate option "A"');
    expect(msg).toContain('episode.questions[4].answer: is required');
  });
  it('checks voice clips', () => {
    const raw = fixtureEpisode();
    raw.questions[0].voice = {read: {id: 'x', sec: 0}, reveal: [{id: '', sec: 1}], dyk: {id: 'd', sec: 1}, outro: {id: 'o', sec: 1}};
    raw.voice = {levelCards: {easy: {id: 'l', sec: 2}, nope: {id: 'n', sec: 1}}};
    const msg = errorOf(() => parseEpisode(raw, opts()));
    expect(msg).toContain('episode.questions[0].voice.read.sec: must be greater than 0, got 0');
    expect(msg).toContain('episode.questions[0].voice.reveal[0].id: must be a non-empty string');
    expect(msg).toContain('episode.questions[0].voice.dyk: has a clip but the question has no didYouKnow');
    expect(msg).toContain('episode.questions[0].voice.outro: unknown key');
    expect(msg).toContain('episode.voice.levelCards.nope: no level "nope"');
  });
  it('checks timings, segments and parts', () => {
    const raw = fixtureEpisode();
    raw.timings = {timerSec: 0, readsec: 3, holdSec: -1};
    raw.segments = {hook: 'no', scorebord: false};
    raw.parts = {by: 'chapter'};
    const msg = errorOf(() => parseEpisode(raw, opts()));
    expect(msg).toContain('episode.timings.timerSec: must be greater than 0');
    expect(msg).toContain('episode.timings.readsec: unknown key (did you mean "readSec"?)');
    expect(msg).toContain('episode.timings.holdSec: must be at least 0, got -1');
    expect(msg).toContain('episode.segments.hook: must be true or false, got string');
    expect(msg).toContain('did you mean "scoreboard"?');
    expect(msg).toContain('episode.parts.by: must be "level", got "chapter"');
  });
});

describe('parseEpisode: bonus rounds', () => {
  it('checks the type, its phases, data keys and the question it follows', () => {
    const raw = fixtureEpisode();
    raw.bonus.push(
      {id: 'b2', type: 'serch', afterQuestion: 'q9'},
      {id: 'b3', type: 'search', afterQuestion: 'q3', data: {searches: []}, timings: {plya: 3}, voice: {play: {id: 'v', sec: 1}}},
    );
    const msg = errorOf(() => parseEpisode(raw, opts()));
    expect(msg).toContain('episode.bonus[1].type: no bonus type "serch" (did you mean "search"?)');
    expect(msg).toContain('episode.bonus[1].afterQuestion: no question "q9"');
    expect(msg).toContain('episode.bonus[2].data.options: is required by bonus type "search"');
    expect(msg).toContain('episode.bonus[2].timings.plya: no phase "plya"');
    expect(msg).toContain('episode.bonus[2].voice.play: no voiced phase of "search" "play"');
  });
  it('enforces the format allow-list', () => {
    const formats = fixtureFormats();
    const strict = {...formats.require('classic'), bonusTypes: ['emoji']};
    const reg = {...formats, get: (n: string) => (n === 'classic' ? strict : formats.get(n))};
    expect(errorOf(() => parseEpisode(fixtureEpisode(), {formats: reg, bonusTypes: fixtureBonus()}))).toContain('bonus type "search" is not allowed by this format');
  });
});

describe('manifests', () => {
  it('format name must match its folder and name a known variant', () => {
    const msg = errorOf(() => parseFormatManifest({name: 'a', variant: 'xmas'}, 'formats/b/format.json', 'b'));
    expect(msg).toContain('format.name: "a" must match its folder name "b"');
    expect(msg).toContain('unknown theme variant "xmas"');
  });
  it('bonus type phases: one timer, not voiced, unique ids', () => {
    const msg = errorOf(() =>
      parseBonusTypeManifest({
        type: 't',
        phases: [
          {id: 'a', sec: 1, timer: true, voiced: true},
          {id: 'a', sec: 1, timer: true},
        ],
      }),
    );
    expect(msg).toContain('a timer phase cannot be voiced');
    expect(msg).toContain('duplicate phase id "a"');
    expect(msg).toContain('at most one phase may be the timer');
  });
});

describe('season pack', () => {
  const ep = (n: number, extra: object = {}) => ({...fixtureEpisode(), season: {id: 's1', name: 'Season One', number: 1, episode: n}, ...extra});

  it('parses and sorts by episode number', () => {
    const pack = parseSeasonPack({id: 's1', name: 'Season One', format: 'classic', episodes: [ep(2), ep(1)]}, opts());
    expect(pack.variant).toBe('nfl');
    expect(pack.episodes.map((e) => e.season?.episode)).toEqual([1, 2]);
  });
  it('reports episode errors under the pack path and checks consistency', () => {
    const bad = ep(1, {title: ''});
    const other = ep(1, {variant: 'gta6'});
    const noSeason = {...fixtureEpisode()};
    delete noSeason.season;
    const msg = errorOf(() => parseSeasonPack({id: 's1', name: 'S', format: 'classic', episodes: [bad, other, noSeason, ep(1, {season: {id: 's2', name: 'x', number: 1, episode: 4}})]}, opts()));
    expect(msg).toContain('season.episodes[0].title: must be a non-empty string');
    expect(msg).toContain('season.episodes[1].variant: is "gta6" but the season is "nfl"');
    expect(msg).toContain('season.episodes[2].season: is required in a season pack');
    expect(msg).toContain('season.episodes[3].season.id: is "s2" but the pack is "s1"');
  });
  it('rejects duplicate episode numbers', () => {
    expect(errorOf(() => parseSeasonPack({id: 's1', name: 'S', format: 'classic', episodes: [ep(1), ep(1)]}, opts()))).toContain('duplicate episode number "1"');
  });
});
