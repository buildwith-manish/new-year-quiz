import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {BASE_ROLES, QUIZ_CANVAS, VARIANT_NAMES, backdropFromAccent, createQuizTheme, fromHd, layoutOf, levelStyle, mixHex, ref, refFrame, refScale, textStyle} from './index';

describe('units', () => {
  it('one reference unit is 2 px on both canvases', () => {
    expect(refScale(QUIZ_CANVAS.landscape)).toBe(2);
    expect(refScale(QUIZ_CANVAS.portrait)).toBe(2);
    expect(ref(QUIZ_CANVAS.landscape, 24)).toBe(48);
  });
  it('reference frames are 1280x720 and 720x1280', () => {
    expect(refFrame(QUIZ_CANVAS.landscape)).toEqual({w: 1280, h: 720});
    expect(refFrame(QUIZ_CANVAS.portrait)).toEqual({w: 720, h: 1280});
  });
  it('converts 1920x1080 units by 2/3', () => {
    expect(fromHd(96)).toBe(64);
    expect(fromHd(28)).toBe(18.67);
  });
  it('canvases run at 60 fps', () => {
    expect(QUIZ_CANVAS.landscape).toEqual({fps: 60, width: 2560, height: 1440});
    expect(QUIZ_CANVAS.portrait).toEqual({fps: 60, width: 1440, height: 2560});
  });
});

describe('variants', () => {
  it.each(VARIANT_NAMES)('%s has every base role and valid colours', (name) => {
    const t = createQuizTheme({variant: name});
    for (const r of BASE_ROLES) expect(t.quiz.type[r], `${name}.${r}`).toBeDefined();
    expect(t.quiz.levels.length).toBeGreaterThan(0);
    for (const l of t.quiz.levels) {
      expect(l.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(l.background).toBeTruthy();
      expect(l.wallpaper).toHaveLength(2);
    }
    expect(t.canvas.fps).toBe(60);
  });
  it('only bundled weights are used', () => {
    for (const name of VARIANT_NAMES) for (const r of Object.values(createQuizTheme({variant: name}).quiz.type)) expect([400, 500, 600, 700]).toContain(r.weight);
  });
  it('level counts and accents follow the sources', () => {
    expect(createQuizTheme({variant: 'gta6'}).quiz.levels.map((l) => l.accent)).toEqual(['#30D158', '#FF9F0A', '#FF453A']);
    expect(createQuizTheme({variant: 'nfl'}).quiz.levels.map((l) => l.id)).toEqual(['rookie', 'starter', 'hof']);
    expect(createQuizTheme({variant: 'dontsay'}).quiz.levels).toHaveLength(5);
    expect(createQuizTheme({variant: 'christmas'}).quiz.levels.map((l) => l.accent)).toEqual(['#30D158', '#FF453A', '#FFC857']);
  });
  it('type sizes follow the sources (reference units)', () => {
    expect(createQuizTheme({variant: 'nfl'}).quiz.type.reveal.size).toBe(88);
    expect(createQuizTheme({variant: 'gta6'}).quiz.type.title.size).toBe(58.67);
    expect(createQuizTheme({variant: 'christmas'}).quiz.type.hero.size).toBe(92);
    expect(createQuizTheme().quiz.type.hero.size).toBe(92);
  });
  it('only dontsay uses Nunito for numbers', () => {
    for (const name of VARIANT_NAMES) {
      const t = createQuizTheme({variant: name});
      expect(t.quiz.font.number.includes('Nunito')).toBe(name === 'dontsay');
      expect(textStyle(t, 'number').fontFamily).toBe(t.quiz.font.number);
    }
  });
  it('no variant names SF Pro or an Apple font', () => {
    for (const name of VARIANT_NAMES) {
      const t = createQuizTheme({variant: name});
      expect(JSON.stringify(t.quiz.font)).not.toMatch(/SF Pro|San Francisco|-apple-system/);
    }
  });
  it('a variant changes nothing it does not list', () => {
    const base = createQuizTheme();
    const x = createQuizTheme({variant: 'nfl'});
    expect(x.quiz.glass).toEqual(base.quiz.glass);
    expect(x.quiz.radius).toEqual(base.quiz.radius);
    expect(x.quiz.rim).toEqual(base.quiz.rim);
  });
  it('unknown variant, role and level fail with the valid names', () => {
    expect(() => createQuizTheme({variant: 'nope' as never})).toThrow(/Valid: base, gta6/);
    expect(() => textStyle(createQuizTheme(), 'nope')).toThrow(/Roles: caption/);
    expect(() => levelStyle(createQuizTheme({variant: 'nfl'}), 'nope')).toThrow(/rookie, starter, hof/);
  });
});

describe('level overrides from the episode file', () => {
  it('an accent override by id re-derives backdrop and wallpaper, leaves other levels alone', () => {
    const t = createQuizTheme({variant: 'nfl', levels: {starter: {accent: '#00FFAA'}}});
    const a = levelStyle(t, 'starter');
    expect(a.accent).toBe('#00FFAA');
    expect(a.background).toBe(backdropFromAccent('#00FFAA'));
    expect(levelStyle(t, 'rookie').accent).toBe('#30D158');
    expect(levelStyle(t, 'rookie').background).toBe(createQuizTheme({variant: 'nfl'}).quiz.levels[0].background);
  });
  it('an explicit background override wins; array form by index; per-call override too', () => {
    const t = createQuizTheme({variant: 'gta6', levels: [undefined, {accent: '#112233', background: 'red'}]});
    expect(levelStyle(t, 1).background).toBe('red');
    expect(levelStyle(t, 0).accent).toBe('#30D158');
    expect(levelStyle(createQuizTheme({variant: 'gta6'}), 2, {accent: '#ABCDEF'}).accent).toBe('#ABCDEF');
  });
});

describe('theme is a kit theme', () => {
  it('has the kit fields and the quiz tokens', () => {
    const t = createQuizTheme({variant: 'dontsay', canvas: 'portrait'});
    expect(t.canvas).toEqual({fps: 60, width: 1440, height: 2560});
    expect(t.quiz.orientation).toBe('portrait');
    expect(t.glass.card).toBeDefined();
    expect(t.motion.easing.ios).toEqual([0.32, 0.72, 0, 1]);
    expect(t.colors.accent).toBe('#4DA3FF');
  });
  it('is deterministic', () => {
    expect(createQuizTheme({variant: 'nfl'})).toEqual(createQuizTheme({variant: 'nfl'}));
  });
});

describe('layout', () => {
  it('landscape matches search-history layout.ts', () => {
    const l = layoutOf(createQuizTheme());
    expect(l.content).toEqual({left: 64, right: 1216, top: 32, bottom: 680, w: 1152, h: 648});
  });
  it('portrait content stays inside the frame', () => {
    const l = layoutOf(createQuizTheme({canvas: 'portrait'}));
    expect(l.frame).toEqual({w: 720, h: 1280});
    expect(l.content.left).toBeGreaterThan(0);
    expect(l.content.right).toBeLessThan(720);
    expect(l.content.top).toBeGreaterThan(0);
    expect(l.content.bottom).toBeLessThan(1280);
  });
});

describe('colour helper', () => {
  it('mixes', () => expect(mixHex('#000000', '#FFFFFF', 0.5)).toBe('#808080'));
});

describe('purity of the theme folder', () => {
  it('uses no Math.random and no wall clock', () => {
    const dir = __dirname;
    for (const f of readdirSync(dir).filter((n) => /\.(ts|tsx)$/.test(n) && !n.endsWith('.test.ts'))) {
      const src = readFileSync(join(dir, f), 'utf8');
      expect(src, f).not.toMatch(/Math\.random|Date\.now|new Date\(|performance\.now/);
    }
  });
});

describe('episode levels', () => {
  const ids = (v: ReturnType<typeof createQuizTheme>) => v.quiz.levels.map((l) => l.id);
  it('unknown ids take the variant style at their position', () => {
    const base = createQuizTheme({variant: 'nfl'});
    const t = createQuizTheme({variant: 'nfl', episode: {levels: [{id: 'easy'}, {id: 'medium'}, {id: 'hard'}]}});
    expect(ids(t)).toEqual(['easy', 'medium', 'hard']);
    expect(levelStyle(t, 'easy').accent).toBe(levelStyle(base, 0).accent);
    expect(levelStyle(t, 'hard').accent).toBe(levelStyle(base, 2).accent);
    expect(levelStyle(t, 'medium').index).toBe(1);
  });
  it('wraps when the episode has more levels than the variant', () => {
    const base = createQuizTheme({variant: 'nfl'});
    const n = base.quiz.levels.length;
    const t = createQuizTheme({variant: 'nfl', episode: {levels: Array.from({length: n + 2}, (_, i) => ({id: `L${i}`}))}});
    expect(levelStyle(t, `L${n}`).accent).toBe(levelStyle(base, 0).accent);
    expect(levelStyle(t, `L${n + 1}`).accent).toBe(levelStyle(base, 1).accent);
  });
  it('episode accents apply and re-derive the background; theme overrides win', () => {
    const t = createQuizTheme({variant: 'nfl', episode: {levels: [{id: 'a', accent: '#112233'}, {id: 'b'}]}});
    expect(levelStyle(t, 'a').accent).toBe('#112233');
    expect(levelStyle(t, 'a').background).not.toBe(levelStyle(createQuizTheme({variant: 'nfl'}), 0).background);
    const w = createQuizTheme({variant: 'nfl', episode: {levels: [{id: 'a', accent: '#112233'}]}, levels: {a: {accent: '#445566'}}});
    expect(levelStyle(w, 'a').accent).toBe('#445566');
  });
  it('an id the variant knows keeps its own style, wherever it sits', () => {
    const base = createQuizTheme({variant: 'nfl'});
    const known = base.quiz.levels[2].id;
    const t = createQuizTheme({variant: 'nfl', episode: {levels: [{id: known}, {id: 'x'}]}});
    expect(levelStyle(t, known).accent).toBe(levelStyle(base, known).accent);
  });
  it('numeric levels wrap and an unknown id without an episode still throws', () => {
    const t = createQuizTheme({variant: 'nfl'});
    const n = t.quiz.levels.length;
    expect(levelStyle(t, n).accent).toBe(levelStyle(t, 0).accent);
    expect(() => levelStyle(t, 'easy')).toThrow(/no level "easy"/);
  });
});
