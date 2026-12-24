import {staticFile} from 'remotion';

/**
 * Loads the thumbnail fonts from public/fonts (Inter 700, Inter 900, Anton 400).
 * Add a font: drop the .woff2 into public/fonts and add a line to FONT_FILES.
 * The caller (Thumbnail.tsx) holds a delayRender until this promise resolves.
 */
const FONT_FILES = [
  {family: 'Inter', weight: '700', file: 'fonts/Inter-700.woff2'},
  {family: 'Inter', weight: '900', file: 'fonts/Inter-900.woff2'},
  {family: 'Anton', weight: '400', file: 'fonts/Anton-400.woff2'},
] as const;

let started: Promise<void> | null = null;

export const loadThumbFonts = (): Promise<void> => {
  if (started) return started;
  started = Promise.all(
    FONT_FILES.map(async ({family, weight, file}) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight});
      await face.load();
      (document.fonts as FontFaceSet & {add(face: FontFace): FontFaceSet}).add(face);
    }),
  )
    .then(() => undefined)
    .catch((err) => {
      console.error('Thumbnail font failed to load. Check public/fonts.', err);
    });
  return started;
};
