import React from 'react';
import {MatchedElement} from '../../kit/transitions';
import {IosBackground, glassPanel, levelStyle, ref, textStyle, type QuizTheme} from '../../quiz/theme';
import {demoRects} from './rects';
import type {VisualContent} from './episode';

export interface DemoSceneProps {
  theme: QuizTheme;
  /** Frame for the backdrop light drift. Passed in, never read from the clock. */
  frame: number;
  /** Scene number: picks the level accent, the number and (odd numbers) the flipped layout. */
  index: number;
  content: VisualContent;
}

const NumberCard: React.FC<{theme: QuizTheme; accent: string; value: number; label: string; radius: number}> = ({theme, accent, value, label, radius}) => (
  <div style={{...glassPanel(theme, radius, {accent}), width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: ref(theme.canvas, theme.quiz.space.sm)}}>
    <div style={textStyle(theme, 'label', {color: theme.quiz.color.text.secondary, scale: 0.8})}>{label}</div>
    <div style={textStyle(theme, 'number', {color: accent})}>{Math.round(value)}</div>
  </div>
);

/**
 * One scene for the visual demos: theme backdrop, a question panel, a number panel (a matched element, so every
 * transition kind has something to morph) and an answer list. Scenes paint their own backdrop, as the kit asks.
 * Everything is a function of the props, so the same scene is identical on both sides of a transition.
 */
export const DemoScene: React.FC<DemoSceneProps> = ({theme, frame, index, content}) => {
  const flip = index % 2 === 1;
  const rects = demoRects(theme, flip);
  const lv = levelStyle(theme, index % theme.quiz.levels.length);
  const {color, space, radius} = theme.quiz;
  const r = (n: number) => ref(theme.canvas, n);
  const value = content.numbers[index % content.numbers.length];
  const at = (b: {x: number; y: number; width: number; height: number}): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.width, height: b.height, boxSizing: 'border-box'});

  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: theme.quiz.font.text, background: color.bg}}>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} />
      <div style={{...glassPanel(theme, radius.card, {accent: lv.accent}), ...at(rects.question), padding: r(space.xl), display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: r(space.md)}}>
        <div style={textStyle(theme, 'label', {color: lv.accent, scale: 0.8})}>{content.label}</div>
        <div style={textStyle(theme, 'title')}>{content.question}</div>
        <div style={textStyle(theme, 'caption', {color: color.text.hint})}>{content.hint}</div>
      </div>
      <MatchedElement
        id="number"
        rect={rects.number}
        number={{value, render: (v) => <NumberCard theme={theme} accent={lv.accent} value={v} label={content.label} radius={radius.card} />}}
      >
        <NumberCard theme={theme} accent={lv.accent} value={value} label={content.label} radius={radius.card} />
      </MatchedElement>
      <div style={{...glassPanel(theme, radius.panel), ...at(rects.list), padding: `${r(space.sm)}px ${r(space.lg)}px`, overflow: 'hidden'}}>
        {content.answers.map((a, i) => (
          <div key={a} style={{display: 'flex', alignItems: 'center', height: r(64), gap: r(space.md), borderTop: i ? `${r(1)}px solid ${color.hairline}` : 'none'}}>
            <div style={{...textStyle(theme, 'counter', {color: lv.accent, scale: 0.8}), width: r(space.xl)}}>{String.fromCharCode(65 + i)}</div>
            <div style={textStyle(theme, 'body')}>{a}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** The caption pill drawn over the hud strip, outside any camera or transition so it stays still. */
export const CaptionPill: React.FC<{theme: QuizTheme; text: string; accent?: string}> = ({theme, text, accent}) => {
  const rect = demoRects(theme).hud;
  const {space, radius, color} = theme.quiz;
  return (
    <div style={{position: 'absolute', left: rect.x, top: rect.y, height: rect.height, display: 'flex', alignItems: 'center', ...glassPanel(theme, radius.pill, {accent, depth: 0.4}), padding: `0 ${ref(theme.canvas, space.lg)}px`, zIndex: 100}}>
      <span style={textStyle(theme, 'label', {color: color.text.secondary, scale: 0.8})}>{text}</span>
    </div>
  );
};
