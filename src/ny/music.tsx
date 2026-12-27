import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {FPS} from './theme';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FADE = 3 * FPS;

// public/music/: main.mp3 is "Sunday Prize Ceremony", bonus.mp3 is "Seven Wooden Knots".
// loopAt stops each pass before the song's own ending; gain keeps both well under the voice.
export const TRACKS = {
  main: {file: 'music/main.mp3', seconds: 179.9, loopAt: 168, gain: 0.09},
  bonus: {file: 'music/bonus.mp3', seconds: 174, loopAt: 171, gain: 0.098},
};

/** A track playing from frame `from` to `to`, looped with a crossfade. */
export const Music: React.FC<{track: keyof typeof TRACKS; from: number; to: number}> = ({track, from, to}) => {
  const {file, loopAt, gain} = TRACKS[track];
  const pass = loopAt * FPS;
  const step = pass - FADE;
  const passes = Math.max(1, Math.ceil((to - from - FADE) / step));
  return (
    <>
      {Array.from({length: passes}, (_, i) => {
        const start = from + i * step;
        const length = Math.min(pass, to - start);
        return (
          <Sequence key={i} from={start} durationInFrames={length}>
            <Audio src={staticFile(file)} volume={(f) => gain * interpolate(f, [0, FADE], [0, 1], CLAMP) * interpolate(f, [length - FADE, length - 1], [1, 0], CLAMP)} />
          </Sequence>
        );
      })}
    </>
  );
};

/** The last seconds of the main song, so its own ending lands on the end of the video. */
export const Ending: React.FC<{from: number; length: number}> = ({from, length}) => {
  const {file, seconds, gain} = TRACKS.main;
  return (
    <Sequence from={from} durationInFrames={length}>
      <Audio src={staticFile(file)} startFrom={Math.floor(seconds * FPS) - length} volume={(f) => gain * 1.4 * interpolate(f, [0, FPS], [0, 1], CLAMP)} />
    </Sequence>
  );
};
