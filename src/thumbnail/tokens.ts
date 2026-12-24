/** Quiz Matrix thumbnail design tokens (same values as the HTML templates). */
export const THUMB = {
  width: 1280,
  height: 720,
  base: '#060814', // page background
  accent: '#38E1FF', // cyan: accent words, joiner, frame
  yellow: '#FF9F07', // orange-yellow: the "?" answer
  glow: '#16264f', // soft centre glow behind the subject
  ink: '#000000', // outlines and hard shadows
  white: '#FFFFFF',
} as const;

export const FONT_STACK = {
  inter: 'Inter, -apple-system, system-ui, sans-serif',
  anton: 'Anton, Inter, sans-serif',
} as const;
