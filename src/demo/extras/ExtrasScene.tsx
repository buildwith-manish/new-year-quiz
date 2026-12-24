import React from 'react';
import {useCurrentFrame} from 'remotion';
import {
  CounterTick, DateCard, DateChip, DeviceIcons, MapDropPin, MapPin, PhotoGridTiles, ProfilePair, Silhouette, SliderFill, TimelineCard, TimelineLeak,
  Waveform, dateFromText,
} from '../../quiz/components/extras';
import {IosBackground, levelStyle, ref, type QuizTheme} from '../../quiz/theme';
import type {ExtrasContent} from './episode';

export type ExtrasPage = 'info' | 'visual' | 'maps';
export const EXTRAS_PAGES: readonly ExtrasPage[] = ['info', 'visual', 'maps'];

export interface ExtrasSceneProps {
  theme: QuizTheme;
  content: ExtrasContent;
  page: ExtrasPage;
  /** Draw this frame instead of the current one (for stills). */
  frame?: number;
}

/** Shows every extra of a page at fixed reference-unit positions. Pure function of the frame. */
export const ExtrasScene: React.FC<ExtrasSceneProps> = ({theme, content, page, frame}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const r = (n: number) => ref(theme.canvas, n);
  const lv = levelStyle(theme, content.level);
  const accent = lv.accent;
  const at = (left: number, top: number, node: React.ReactNode) => (
    <div style={{position: 'absolute', left: r(left), top: r(top)}}>{node}</div>
  );
  const base = {theme, frame: f, accent};
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <IosBackground theme={theme} accent={accent} background={lv.background} frame={f} />
      {page === 'info' && (
        <>
          <DateCard {...base} at={0.2} left={64} top={64} width={200} date={dateFromText(content.answers.release) ?? ''} />
          <DateChip {...base} at={0.3} x={200} top={330} text={dateFromText(content.answers.period) ?? ''} />
          {at(300, 64, <CounterTick {...base} at={0.2} from={content.counter.from} to={content.counter.to} dur={1.5} size={150} />)}
          {at(520, 64, <ProfilePair {...base} at={0.3} a={content.profiles.a} b={content.profiles.b} width={220} avatar={90} />)}
          <TimelineCard {...base} at={0.4} left={64} top={420} width={540} nodes={content.timeline} />
          <TimelineLeak {...base} at={0.5} left={640} top={420} width={576} nodes={content.timeline.slice(1)} leak={content.leak} />
        </>
      )}
      {page === 'visual' && (
        <>
          {at(64, 64, <SliderFill {...base} at={0.2} value={content.slider.value} dur={1.2} />)}
          {at(210, 64, <Silhouette {...base} frame={f} at={0.3} shape={content.silhouette} size={180} />)}
          {at(420, 64, <PhotoGridTiles {...base} at={0.3} tiles={content.tiles} tile={92} gap={8} />)}
          {at(740, 64, <Waveform {...base} at={0.2} width={320} height={100} seed="demo" />)}
          {at(740, 200, <SliderFill {...base} at={0.4} value={content.slider.horizontalValue} dur={1.2} orientation="horizontal" glyph="volume" width={320} height={80} />)}
          {at(64, 400, <DeviceIcons theme={theme} frame={f} at={0.3} devices={content.devices} greyAt={1.4} cardW={180} cardH={190} gap={16} />)}
        </>
      )}
      {page === 'maps' && (
        <>
          {at(64, 140, <MapPin {...base} at={0.3} x={0.5} y={0.62} width={560} height={340} label={content.pins.single} />)}
          {at(656, 140, <MapDropPin {...base} at={0.3} dropAt={1.6} labels={content.pins.labels} wrongIndex={content.pins.wrongIndex} width={560} height={340} seed="drop" />)}
        </>
      )}
    </div>
  );
};
