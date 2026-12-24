import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SPRING, enter, enterStyle, staggerDelay} from '../../kit/motion';
import {unit} from '../../kit/tokens';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle, type LevelOverride, type QuizTheme} from '../../quiz/theme';
import type {FoundationContent} from './episode';

export interface FoundationScreenProps {
  theme: QuizTheme;
  content: FoundationContent;
  /** Which level to show (id or index). */
  level: string | number;
  /** Episode-file override of that level. */
  override?: LevelOverride;
  /** Draw this frame instead of the current one (for stills). */
  frame?: number;
}

/**
 * One screen that exercises the theme: backdrop, HUD pill, question card, number card, grouped answer list, level
 * swatches, footer. Every string comes from `content`; every colour, size and radius from `theme`. A pure function
 * of the frame: motion is the kit's `enter` on the 60 fps clock.
 */
export const FoundationScreen: React.FC<FoundationScreenProps> = ({theme, content, level, override, frame}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const t = f / theme.canvas.fps;
  const r = (n: number) => ref(theme.canvas, n);
  const L = layoutOf(theme);
  const {color, radius, space, levels} = theme.quiz;
  const lv = levelStyle(theme, level, override);
  const portrait = theme.quiz.orientation === 'portrait';

  const k = unit(theme);
  const appear = (i: number): React.CSSProperties => {
    const s = enter(t, 0.2 + staggerDelay(i, theme.motion.stagger.base), SPRING.SMOOTH, theme.canvas.fps);
    return enterStyle({...s, y: s.y * k, blur: s.blur * k});
  };

  const hud = (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: r(L.hudH), ...appear(0)}}>
      <div style={{...glassPanel(theme, radius.pill, {accent: lv.accent, depth: 0.4}), display: 'flex', alignItems: 'center', gap: r(space.sm + 4), height: '100%', padding: `0 ${r(space.lg)}px`}}>
        <div style={{width: r(14), height: r(14), borderRadius: r(7), background: lv.accent}} />
        <div style={textStyle(theme, 'label', {color: color.text.secondary, scale: 0.8})}>{content.levelNames[lv.index] ?? lv.id}</div>
      </div>
      <div style={{...glassPanel(theme, radius.pill, {depth: 0.4}), display: 'flex', alignItems: 'center', gap: r(space.sm), height: '100%', padding: `0 ${r(space.lg)}px`}}>
        <span style={textStyle(theme, 'counter')}>{String(content.hud.counterIndex).padStart(2, '0')}</span>
        <span style={textStyle(theme, 'counter', {color: color.text.hint, scale: 0.75})}>/ {content.hud.counterTotal}</span>
      </div>
    </div>
  );

  const question = (
    <div style={{...glassPanel(theme, radius.card, {accent: lv.accent}), flex: portrait ? '0 0 auto' : 1.6, padding: r(space.xl), display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: r(space.md), ...appear(1)}}>
      <div style={textStyle(theme, 'label', {color: lv.accent, scale: 0.8})}>{content.label}</div>
      <div style={textStyle(theme, 'title')}>{content.question}</div>
      <div style={textStyle(theme, 'caption', {color: color.text.hint})}>{content.hint}</div>
    </div>
  );

  const number = (
    <div style={{...glassPanel(theme, radius.card), flex: portrait ? '0 0 auto' : 1, padding: r(space.xl), display: 'flex', alignItems: 'center', justifyContent: 'center', ...appear(2)}}>
      <div style={textStyle(theme, 'number', {color: lv.accent})}>{content.timerSeconds}</div>
    </div>
  );

  const answers = (
    <div style={{...glassPanel(theme, radius.panel), padding: `${r(space.sm)}px ${r(space.lg)}px`, ...appear(3)}}>
      {content.answers.map((a, i) => (
        <div key={a} style={{display: 'flex', alignItems: 'center', height: r(64), gap: r(space.md), borderTop: i ? `${r(1)}px solid ${color.hairline}` : 'none'}}>
          <div style={{...textStyle(theme, 'counter', {color: lv.accent, scale: 0.8}), width: r(space.xl)}}>{String.fromCharCode(65 + i)}</div>
          <div style={textStyle(theme, 'body')}>{a}</div>
        </div>
      ))}
    </div>
  );

  const swatches = (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: r(space.sm + 4), alignItems: 'center', ...appear(4)}}>
      {levels.map((l, i) => {
        const s = levelStyle(theme, i, i === lv.index ? override : undefined);
        return (
          <div key={l.id} style={{...glassPanel(theme, radius.chip, {depth: 0.4}), display: 'flex', alignItems: 'center', gap: r(space.sm), height: r(40), flexShrink: 0, whiteSpace: 'nowrap', padding: `0 ${r(space.md)}px`, opacity: i === lv.index ? 1 : 0.7}}>
            <div style={{width: r(16), height: r(16), borderRadius: r(8), background: s.accent}} />
            <div style={textStyle(theme, 'caption', {color: color.text.secondary})}>{content.levelNames[i] ?? l.id}</div>
          </div>
        );
      })}
      <div style={{flex: portrait ? '0 0 100%' : 1}} />
      <div style={{...textStyle(theme, 'caption', {color: color.text.hint}), whiteSpace: 'nowrap'}}>
        {theme.quiz.variant} / {theme.canvas.width}x{theme.canvas.height} @ {theme.canvas.fps}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: color.bg, fontFamily: theme.quiz.font.text}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={f} />
      <div style={{position: 'absolute', left: r(L.content.left), top: r(L.content.top), width: r(L.content.w), height: r(L.content.h), display: 'flex', flexDirection: 'column', gap: r(space.md)}}>
        {hud}
        <div style={{display: 'flex', flexDirection: portrait ? 'column' : 'row', gap: r(space.md), flex: portrait ? '0 0 auto' : 1, minHeight: 0}}>
          {question}
          {number}
        </div>
        {answers}
        {swatches}
      </div>
    </AbsoluteFill>
  );
};
