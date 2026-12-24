import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {FONT_STACK, THUMB} from './tokens';

type TitleProps = {
  /** "GUESS THE {WORD}": {braces} = accent colour, \n = new line */
  title: string;
  accent: string;
  split: boolean;
  titleFont?: 'Inter' | 'Anton';
  titleTop?: number;
};

const renderLines = (title: string, accent: string) =>
  title.split('\n').map((line, li) => (
    <React.Fragment key={li}>
      {li > 0 ? <br /> : null}
      {line.split(/(\{.+?\})/g).map((part, pi) =>
        part.startsWith('{') && part.endsWith('}') ? (
          <span
            key={pi}
            style={{
              color: accent,
              textShadow: `0 0 22px color-mix(in srgb, ${accent} 32%, transparent)`,
            }}
          >
            {part.slice(1, -1)}
          </span>
        ) : (
          <React.Fragment key={pi}>{part}</React.Fragment>
        ),
      )}
    </React.Fragment>
  ));

/** Headline that shrinks until it fits (same rules as the HTML templates). */
export const Title: React.FC<TitleProps> = ({title, accent, split, titleFont, titleTop}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [handle] = useState(() => delayRender('Fitting title'));
  const [fit, setFit] = useState<{size: number; top: number} | null>(null);
  const TT = titleTop ?? 56;

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;
    if (split) {
      let f = 170;
      wrap.style.fontSize = f + 'px';
      while (
        (inner.getBoundingClientRect().width > 620 || inner.getBoundingClientRect().height > 640) &&
        f > 40
      ) {
        f -= 2;
        wrap.style.fontSize = f + 'px';
      }
      setFit({size: f, top: (THUMB.height - inner.getBoundingClientRect().height) / 2});
      return;
    }
    let f = 134;
    wrap.style.fontSize = f + 'px';
    while (inner.getBoundingClientRect().width > 1150 && f > 60) {
      f -= 2;
      wrap.style.fontSize = f + 'px';
    }
    setFit({size: f, top: f < 134 ? TT + (134 - f) / 2 : TT});
  }, [title, split, titleFont, TT]);

  useEffect(() => {
    if (fit) continueRender(handle);
  }, [fit, handle]);

  const font = titleFont
    ? {fontFamily: `${titleFont},Inter,sans-serif`, fontWeight: 400, letterSpacing: '.012em'}
    : {fontFamily: FONT_STACK.inter, fontWeight: 900, letterSpacing: '-.035em'};

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'absolute',
        top: fit ? fit.top : TT,
        fontSize: fit ? fit.size : 134,
        ...(split
          ? {left: 30, width: 640, lineHeight: 1.04, wordSpacing: '.12em', textAlign: 'center'}
          : {left: 0, right: 0, lineHeight: 1, textAlign: 'center'}),
        ...font,
        color: THUMB.white,
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        WebkitTextStroke: '8px #000',
        paintOrder: 'stroke fill',
        filter: 'drop-shadow(8px 8px 0 #000)',
        visibility: fit ? 'visible' : 'hidden',
      }}
    >
      <span ref={innerRef} style={{display: 'inline-block', color: THUMB.white}}>
        {renderLines(title, accent)}
      </span>
    </div>
  );
};
