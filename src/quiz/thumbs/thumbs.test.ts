import {describe, expect, it} from 'vitest';
import {EpisodeThumb} from './index';

describe('episode thumbs (10B)', () => {
  it('exports EpisodeThumb component', () => {
    expect(typeof EpisodeThumb).toBe('function');
  });
});
