import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import lengths from './voice-lengths.json';
import {FPS, findFile} from './theme';

// Clips are public/voiceover/<id>.wav; ids are listed in public/voiceover/lines.csv.
// voice-lengths.json holds each clip's spoken length in seconds: update it if you replace a clip with a longer one.
const speech = (id: string) => (findFile(`voiceover/${id}`) ? Math.ceil(((lengths as Record<string, number>)[id] ?? 0) * FPS) : 0);

/** A scene's length: at least `min`, longer if the clip starting at `at` needs it. */
export const holdFor = (min: number, at: number, id: string) => Math.max(min, at + speech(id) + 14);

export const Voice: React.FC<{id: string; at: number}> = ({id, at}) => {
  const file = findFile(`voiceover/${id}`);
  return file ? <Sequence from={at}><Audio src={staticFile(file)} /></Sequence> : null;
};
