import React from 'react';
import {Composition} from 'remotion';
import {episodeMetadata, partCount, partMetadata, previewMetadata} from '../_shared';
import {MULTIPLE_CHOICE_MANIFEST, MultipleChoiceEpisode} from './MultipleChoiceEpisode';
import {SAMPLE_MULTIPLE_CHOICE_EPISODE} from './sample';

/** How long the preview composition shows, seconds. */
const PREVIEW_SEC = 24;

const sample = episodeMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, MULTIPLE_CHOICE_MANIFEST);
const sampleParts = partCount(SAMPLE_MULTIPLE_CHOICE_EPISODE, MULTIPLE_CHOICE_MANIFEST);
const samplePreview = previewMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, PREVIEW_SEC, MULTIPLE_CHOICE_MANIFEST);

/**
 * The compositions of the format: the whole episode, one composition per part (the chunked render workflow) and a
 * short preview. Every duration is computed from the episode that is given, never from the sample: `calculateMetadata`
 * rebuilds the timeline of the input episode, so a composition always matches the episode it plays.
 */
const MultipleChoiceRegister: React.FC = () => (
  <>
    <Composition
      id="Format-MultipleChoice-Full"
      component={MultipleChoiceEpisode}
      durationInFrames={sample.durationInFrames}
      fps={sample.fps}
      width={sample.width}
      height={sample.height}
      defaultProps={{episode: SAMPLE_MULTIPLE_CHOICE_EPISODE}}
      calculateMetadata={({props}) => episodeMetadata(props.episode, MULTIPLE_CHOICE_MANIFEST)}
    />
    {Array.from({length: sampleParts}, (_, i) => (
      <Composition
        key={i}
        id={`Format-MultipleChoice-Part${i + 1}`}
        component={MultipleChoiceEpisode}
        durationInFrames={partMetadata(SAMPLE_MULTIPLE_CHOICE_EPISODE, i, MULTIPLE_CHOICE_MANIFEST).durationInFrames}
        fps={sample.fps}
        width={sample.width}
        height={sample.height}
        defaultProps={{episode: SAMPLE_MULTIPLE_CHOICE_EPISODE, part: i}}
        calculateMetadata={({props}) => partMetadata(props.episode, props.part ?? 0, MULTIPLE_CHOICE_MANIFEST)}
      />
    ))}
    <Composition
      id="Format-MultipleChoice-Preview"
      component={MultipleChoiceEpisode}
      durationInFrames={samplePreview.durationInFrames}
      fps={sample.fps}
      width={sample.width}
      height={sample.height}
      defaultProps={{episode: SAMPLE_MULTIPLE_CHOICE_EPISODE, previewSec: PREVIEW_SEC}}
      calculateMetadata={({props}) => previewMetadata(props.episode, props.previewSec ?? PREVIEW_SEC, MULTIPLE_CHOICE_MANIFEST)}
    />
  </>
);

export default MultipleChoiceRegister;
