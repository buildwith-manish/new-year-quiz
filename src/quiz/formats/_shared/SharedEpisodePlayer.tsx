import React, {useMemo} from 'react';
import {AbsoluteFill, getInputProps, Sequence, useCurrentFrame} from 'remotion';
import {Atmosphere} from '../../../kit/background';
import {CameraRig} from '../../../kit/camera';
import {Finish} from '../../../kit/finish';
import {KitFontGate, ThemeProvider} from '../../../kit/tokens';
import {TransitionScene} from '../../../kit/transitions';
import {Reminder} from '../../screens';
import {SoundLayer} from '../../sound';
import {createQuizTheme, levelStyle} from '../../theme';
import {atmosphereTheme, cameraKeyframes} from './camera';
import {episodeCopy} from './copy';
import {episodeTimeline} from './metadata';
import {segmentView, type SegmentContext} from './Segments';
import {partStart, partTimeline, previewTimeline} from './timeline';
import {planCuts} from './transitions';
import type {SharedPlayerProps} from './types';

/** How long the reminder stays up when the episode does not say, seconds. */
const REMINDER_SEC = 2.5;

/**
 * The shared episode player. It plays any episode of any format:
 *
 * - the theme and the timeline are built once per episode, never per frame;
 * - every segment of the engine is played (hook, rules, level card, question, bonus round, score card, scoreboard,
 *   outro) and an unknown kind throws instead of playing a blank screen;
 * - the cuts are motion-kit transitions, the camera drifts from one segment to the next, the kit's atmosphere is the
 *   backdrop and the kit's finish grades the picture;
 * - the sound layer (voice, SFX, music) plays the same timeline;
 * - every word on screen comes from the episode's `copy`.
 *
 * The format supplies only its round (its own look) and its manifest.
 */
export const SharedEpisodePlayer: React.FC<SharedPlayerProps> = ({episode, format, part, previewSec, voiceManifest, music, sfxTheme, renderRound, bonusTypes}) => {
  const theme = useMemo(() => createQuizTheme({variant: episode.variant, episode}), [episode]);
  const timeline = useMemo(() => episodeTimeline(episode, format, bonusTypes), [episode, format, bonusTypes]);
  const slice = useMemo(() => {
    if (part !== undefined && part > 0) return partTimeline(timeline, part);
    if (previewSec !== undefined) return previewTimeline(timeline, previewSec);
    return timeline;
  }, [timeline, part, previewSec]);
  /** The frame of the episode this slice starts at: a part plays the episode from there, not from zero. */
  const sliceStart = useMemo(() => (part !== undefined && part > 0 ? partStart(timeline, part) : 0), [timeline, part]);
  const copy = useMemo(() => episodeCopy(episode), [episode]);
  const cuts = useMemo(() => planCuts(slice.segments, slice.fps), [slice]);
  const keyframes = useMemo(() => cameraKeyframes(slice.segments), [slice]);
  const frame = useCurrentFrame();
  const fps = slice.fps;
  const kitRender = (getInputProps() as {kitRender?: {profile?: string; preset?: string}}).kitRender;

  const ctx: SegmentContext = {
    theme,
    episode,
    copy,
    fps,
    firstLevel: episode.levels[0]?.id ?? 0,
    renderRound,
  };

  /** The cut after a segment, in seconds: the screen stays alive until the transition has taken it away. */
  const holdAfter = (index: number): number => (cuts[index] ? cuts[index].duration / fps : 0);

  const reminder = copy.reminder;
  // The reminder is timed against the episode, so a part moves it by the frame the part starts at. A reminder that
  // falls outside the slice is not shown at all.
  const reminderAt = reminder ? Math.round(reminder.atSec * fps) - sliceStart : undefined;
  const reminderDur = reminder ? reminder.durSec ?? REMINDER_SEC : 0;
  const reminderFrames = Math.max(1, Math.round(reminderDur * fps));
  const reminderShows = reminderAt !== undefined && reminderAt >= 0 && reminderAt < slice.totalFrames;

  /** The level on screen now: the kit's atmosphere follows it (the change hides under the level card). */
  const levelAt = useMemo(() => {
    const seg = slice.segments.find((s) => frame >= s.from && frame < s.to);
    return seg && 'level' in seg ? seg.level.id : episode.levels[0]?.id ?? 0;
  }, [slice.segments, frame, episode.levels]);
  const accent = levelStyle(theme, levelAt).accent;
  const reminderLevel = levelAt;

  return (
    <KitFontGate>
      <ThemeProvider theme={theme}>
        <AbsoluteFill>
          <Finish level="light" finalOnly kitRender={kitRender} frame={frame}>
            <CameraRig frame={frame} keyframes={keyframes} theme={theme}>
              <AbsoluteFill>
                <Atmosphere frame={frame} preset="midnight-aurora" intensity={0.8} quiet theme={atmosphereTheme(theme, accent)} />
                {slice.segments.map((seg, i) => (
                  <Sequence key={`segment-${i}`} from={seg.from} durationInFrames={Math.max(1, seg.to - seg.from)}>
                    {segmentView(seg, frame - seg.from, ctx, holdAfter(i))}
                  </Sequence>
                ))}
                {cuts.map((cut, i) => {
                  const prev = slice.segments[i];
                  const next = slice.segments[i + 1];
                  return (
                    <Sequence key={`cut-${i}`} from={cut.from} durationInFrames={cut.duration}>
                      <TransitionScene
                        frame={frame}
                        theme={theme}
                        kind={cut.kind}
                        start={cut.from / fps}
                        duration={cut.duration / fps}
                        outgoing={segmentView(prev, prev.to - prev.from - 1, ctx, holdAfter(i))}
                        incoming={segmentView(next, frame - next.from, ctx, holdAfter(i + 1))}
                      />
                    </Sequence>
                  );
                })}
                {reminder && reminderAt !== undefined && reminderShows ? (
                  <Sequence from={reminderAt} durationInFrames={reminderFrames}>
                    <Reminder
                      theme={theme}
                      frame={frame - reminderAt}
                      dur={reminderDur}
                      level={reminderLevel}
                      variant={reminder.variant ?? 'pill'}
                      text={reminder.text}
                      lead={reminder.lead}
                    />
                  </Sequence>
                ) : null}
              </AbsoluteFill>
            </CameraRig>
          </Finish>
          <SoundLayer timeline={slice} manifest={voiceManifest ?? {}} music={music ?? null} sfxTheme={sfxTheme} />
        </AbsoluteFill>
      </ThemeProvider>
    </KitFontGate>
  );
};
