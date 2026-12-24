import type {ThumbnailProps} from './Thumbnail';

/**
 * One entry per thumbnail template. Each key becomes a Still in Remotion Studio (see src/Root.tsx).
 * Images live in public/thumbs/<preset>/ and are referenced relative to public/.
 *
 * Add a new one: copy an entry, change the key (letters and numbers only), title and images.
 */
export const PRESETS = {
  // two items joined by "+"
  GuessTheWord: {
    layout: 'two',
    title: 'GUESS THE {WORD}',
    joiner: '+',
    images: ['thumbs/guess-the-word/1.png', 'thumbs/guess-the-word/2.png'],
  },

  // same layout with the condensed Anton headline
  ChristmasMovie: {
    layout: 'two',
    title: 'GUESS {CHRISTMAS} MOVIE',
    joiner: '+',
    titleFont: 'Anton',
    titleTop: 40,
    images: ['thumbs/christmas-movie/xmas-1.png', 'thumbs/christmas-movie/xmas-2.png'],
  },

  // the real clue pair of the "Guess the Christmas Movie by Emoji" video (guess-the-word, branch christmas-quiz,
  // slot 3: public/xmas/clues/s03_c1.png + s03_c2.png, the 2K upscales, trimmed to their content). Anton headline like DontSayQuiz.
  ChristmasQuiz: {
    layout: 'two',
    title: 'GUESS {CHRISTMAS} MOVIE',
    joiner: '+',
    titleFont: 'Anton',
    titleTop: 40,
    images: ['thumbs/christmas-movie/quiz-clue-1.png', 'thumbs/christmas-movie/quiz-clue-2.png'],
  },

  // headline on the left, one big subject on the right
  DontSay: {
    layout: 'split',
    title: "DON'T\n{SAY}\nWHAT\n{I SAY}",
    images: ['thumbs/dont-say/shh.png'],
  },

  // the "Don't Say The Same As Me" video (guess-the-word, branch dontsay-quiz): zipped-mouth face (own AI art,
  // background keyed out, edge cleaned, trimmed). Anton headline.
  DontSayQuiz: {
    layout: 'split',
    title: "DON'T\n{SAY}\nTHE SAME\nAS {ME}",
    titleFont: 'Anton',
    images: ['thumbs/dont-say/quiz-zip.png'],
  },
} satisfies Record<string, ThumbnailProps>;

export type PresetId = keyof typeof PRESETS;
