import {describe, expect, it} from 'vitest';
import {join} from 'node:path';

/** The pure parts of scripts/voice (no ffprobe, no engine): loaded by path so the .mjs needs no type declarations. */
const load = async (name: string): Promise<any> => import(/* @vite-ignore */ join(__dirname, '../../../scripts/voice', name));

describe('scripts/voice/build_manifest.mjs buildManifest', () => {
  const clips = [
    {id: 'a', sec: 1.5, slot: 'hook'},
    {id: 'b', sec: 2, slot: 'q1.read'},
  ];
  it('writes file and measured seconds for every declared clip', async () => {
    const {buildManifest} = await load('build_manifest.mjs');
    const {manifest, problems} = buildManifest(clips, {a: {file: 'v/a.wav', sec: 1.5004}, b: {file: 'v/b.wav', sec: 2.01}});
    expect(problems).toEqual([]);
    expect(manifest).toEqual({a: {file: 'v/a.wav', sec: 1.5}, b: {file: 'v/b.wav', sec: 2.01}});
  });
  it('names a missing clip, a wrong length and an unknown file', async () => {
    const {buildManifest} = await load('build_manifest.mjs');
    const {problems} = buildManifest(clips, {a: {file: 'v/a.wav', sec: 1.9}, z: {file: 'v/z.wav', sec: 1}});
    expect(problems.join('\n')).toMatch(/b \(q1\.read\): no clip file/);
    expect(problems.join('\n')).toMatch(/a \(hook\): clip is 1\.900 s, the episode says 1\.500 s/);
    expect(problems.join('\n')).toMatch(/z: clip file whose id is not in the episode/);
  });
  it('allows what it is told to allow', async () => {
    const {buildManifest} = await load('build_manifest.mjs');
    const {manifest, problems} = buildManifest(clips, {a: {file: 'v/a.wav', sec: 1.5}, z: {file: 'v/z.wav', sec: 1}}, {allowMissing: true, allowExtra: true});
    expect(problems).toEqual([]);
    expect(Object.keys(manifest)).toEqual(['a']);
  });
});

describe('scripts/voice/episodeVoice.mjs', () => {
  it('applySecs changes only {id, sec} objects under a voice key', async () => {
    const {applySecs} = await load('episodeVoice.mjs');
    const json = {title: 'x', sec: 9, voice: {hook: [{id: 'a', sec: 1}]}, questions: [{id: 'a', sec: 5, voice: {read: [{id: 'a', sec: 2}]}}]};
    const [next, changes] = applySecs(json, {a: 1.2344});
    expect(next.voice.hook[0].sec).toBe(1.234);
    expect(next.questions[0].voice.read[0].sec).toBe(1.234);
    expect(next.questions[0].sec).toBe(5);
    expect(next.sec).toBe(9);
    expect(changes).toHaveLength(2);
  });
  it('flags one id declared with two lengths', async () => {
    const {duplicateProblems} = await load('episodeVoice.mjs');
    expect(duplicateProblems([{id: 'a', sec: 1, slot: 'hook'}, {id: 'a', sec: 1, slot: 'outro'}])).toEqual([]);
    expect(duplicateProblems([{id: 'a', sec: 1, slot: 'hook'}, {id: 'a', sec: 2, slot: 'outro'}])).toHaveLength(1);
  });
});
