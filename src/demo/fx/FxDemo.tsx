import React from 'react';
import {ThemeProvider} from '../../kit/tokens';
import {
  AuroraWallpaper,
  BloomLayer,
  EdgeGlow,
  FilmAtmosphere,
  ListeningGlow,
  LowPowerTint,
  Shake,
  StateBackdrop,
  VoiceBars,
} from '../../quiz/components/fx';
import {SeasonBackdrop, SeasonOverlay, LightString, type Bulb} from '../../quiz/seasons';
import {glassPanel, levelStyle, ref, refFrame, textStyle, type QuizTheme} from '../../quiz/theme';
import {FX_CONTENT, demoVoiceLevels, type FxContent} from './episode';

const VOICE = demoVoiceLevels(3);

const Card: React.FC<{theme: QuizTheme; accent: string; text: string; bloom?: boolean}> = ({theme, accent, text, bloom}) => {
  const rf = refFrame(theme.canvas);
  const w = 360, h = 160;
  return (
    <div
      style={{
        position: 'absolute',
        left: ref(theme.canvas, (rf.w - w) / 2),
        top: ref(theme.canvas, (rf.h - h) / 2 - 40),
        width: ref(theme.canvas, w),
        height: ref(theme.canvas, h),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...glassPanel(theme, theme.quiz.radius.card, {accent}),
      }}
    >
      <span style={textStyle(theme, 'title', {scale: 0.6})}>{text}</span>
      {bloom ? <BloomLayer theme={theme} strength={1} radius={theme.quiz.radius.card} /> : null}
    </div>
  );
};

const Caption: React.FC<{theme: QuizTheme; text: string}> = ({theme, text}) => {
  const rf = refFrame(theme.canvas);
  return (
    <div style={{position: 'absolute', left: 0, width: ref(theme.canvas, rf.w), top: ref(theme.canvas, rf.h - 120), textAlign: 'center'}}>
      <span style={textStyle(theme, 'label', {color: theme.quiz.color.text.secondary})}>{text}</span>
    </div>
  );
};

/** Each effect in its own slot, over the aurora wallpaper with the backdrop blobs and film atmosphere always on. */
export const FxDemo: React.FC<{theme: QuizTheme; frame: number; content?: FxContent}> = ({theme, frame, content = FX_CONTENT}) => {
  const {fps} = theme.canvas;
  const level = levelStyle(theme, content.level);
  const rf = refFrame(theme.canvas);
  const seconds = frame / fps;
  const idx = Math.min(content.slots.length - 1, Math.floor(seconds / content.slotSeconds));
  const slot = content.slots[idx];
  const local = seconds - idx * content.slotSeconds;
  const localFrame = Math.round(local * fps);
  return (
    <ThemeProvider theme={theme}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <AuroraWallpaper theme={theme} accent={level.accent} background={level.background} frame={frame} />
        <StateBackdrop theme={theme} accent={level.accent} frame={frame} />
        {slot.id === 'shake' ? (
          <Shake theme={theme} at={0.3} dur={1.8} amp={10} frame={localFrame} style={{position: 'absolute', inset: 0}}>
            <Card theme={theme} accent={level.accent} text={content.card} />
          </Shake>
        ) : (
          <Card theme={theme} accent={level.accent} text={content.card} bloom={slot.id === 'bloom'} />
        )}
        {slot.id === 'edge' ? <EdgeGlow theme={theme} at={0.3} dur={2} frame={localFrame} /> : null}
        {slot.id === 'lowpower' ? <LowPowerTint theme={theme} at={0.2} dur={2.6} breatheSeconds={1.2} frame={localFrame} /> : null}
        {slot.id === 'listening' ? (
          <ListeningGlow theme={theme} seed={4} accent={level.accent} area={{cx: rf.w / 2, top: rf.h / 2 + 60, height: 90}} wakeAt={0.2} dimAt={1.8} offAt={2.9} frame={localFrame} />
        ) : null}
        {slot.id === 'voice' ? (
          <div style={{position: 'absolute', left: ref(theme.canvas, rf.w / 2 - 80), top: ref(theme.canvas, rf.h / 2 + 70)}}>
            <VoiceBars theme={theme} levels={VOICE} seconds={local} color={level.accent} width={160} height={70} bars={7} />
          </div>
        ) : null}
        <Caption theme={theme} text={slot.label} />
        <FilmAtmosphere theme={theme} frame={frame} />
      </div>
    </ThemeProvider>
  );
};

const bulbsFor = (theme: QuizTheme, c: FxContent['christmas']): Bulb[] =>
  Array.from({length: c.bulbs}, (_, i) =>
    (i + 1) % c.bonusEvery === 0 ? {color: theme.quiz.color.gold, emphasis: true} : {color: i % 2 ? theme.quiz.color.green : theme.quiz.color.red},
  );

/** The Christmas pack, opted into by the demo episode's `packs`: snow, vignette, light string, frame shimmer. */
export const ChristmasDemo: React.FC<{theme: QuizTheme; frame: number; content?: FxContent}> = ({theme, frame, content = FX_CONTENT}) => {
  const {fps} = theme.canvas;
  const level = levelStyle(theme, 0);
  const seconds = frame / fps;
  const bulbs = bulbsFor(theme, content.christmas);
  // one bulb lights every 0.5 s after a 1 s lead
  const lit = Math.max(0, Math.min(bulbs.length, Math.floor((seconds - 1) / 0.5) + 1));
  const pulseIndex = lit - 1;
  const pulseSeconds = seconds - 1 - pulseIndex * 0.5;
  return (
    <ThemeProvider theme={theme}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <AuroraWallpaper theme={theme} accent={level.accent} background={level.background} frame={frame} />
        <SeasonBackdrop theme={theme} packs={content.packs} frame={frame} />
        <Card theme={theme} accent={level.accent} text={content.card} />
        <LightString theme={theme} bulbs={bulbs} litUpTo={lit - 1} pulseIndex={pulseIndex} pulseSeconds={pulseSeconds} mode={seconds > content.christmas.seconds - 3 ? 'all' : 'progress'} frame={frame} />
        <SeasonOverlay theme={theme} packs={content.packs} frame={frame} />
        <Caption theme={theme} text={content.christmas.label} />
      </div>
    </ThemeProvider>
  );
};
