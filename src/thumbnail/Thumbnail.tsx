import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {loadThumbFonts} from './fonts';
import {DEFAULT_H, DEFAULT_TOP, LAYOUTS, type LayoutName} from './layouts';
import {Subject, type FrameStyle} from './Subject';
import {Title} from './Title';
import {FONT_STACK, THUMB} from './tokens';

export type ThumbnailProps = {
  layout: LayoutName;
  /** "GUESS THE {WORD}": {braces} = accent colour, \n = new line */
  title: string;
  /** Image paths inside public/ (one per slot, in order) */
  images: string[];
  /** Symbol between neighbouring items, e.g. "+" */
  joiner?: string;
  /** Big yellow answer for "three" and "one" layouts. Default "?" */
  answer?: string;
  /** Text between the two items of the "versus" layout. Default "VS" */
  vs?: string;
  frame?: FrameStyle;
  accent?: string;
  glow?: string;
  titleFont?: 'Inter' | 'Anton';
  /** Headline top in px (smaller = higher). Default 56 */
  titleTop?: number;
  /** Set false to hide the thin frame around the thumbnail */
  border?: boolean;
  borderWidth?: number;
  borderColor?: string;
};

const NAMES = ['1', '2', '3', '4'];

export const Thumbnail: React.FC<ThumbnailProps> = ({
  layout,
  title,
  images,
  joiner,
  answer = '?',
  vs,
  frame = 'cutout',
  accent = THUMB.accent,
  glow = THUMB.glow,
  titleFont,
  titleTop,
  border = true,
  borderWidth,
  borderColor,
}) => {
  const [fontHandle] = useState(() => delayRender('Thumbnail fonts'));
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    loadThumbFonts().then(() => {
      setFontsReady(true);
      continueRender(fontHandle);
    });
  }, [fontHandle]);

  const L = LAYOUTS[layout];
  if (!L) throw new Error(`Unknown thumbnail layout: ${layout}`);

  const four = !!L.labels;
  const rowTop = four ? 215 : (L.top ?? DEFAULT_TOP);
  const rowH = four ? 340 : (L.h ?? DEFAULT_H);
  const lt = L.top ?? DEFAULT_TOP;
  const lh = L.h ?? DEFAULT_H;

  const x0 = L.slots[0].x;
  const last = L.slots[L.slots.length - 1];
  const x1 = last.x + last.w;
  const glowW = (x1 - x0) * 1.25;
  const glowH = rowH * 1.35;

  const label = (i: number) =>
    four ? 'ABCD'[i] : layout === 'one' ? 'ITEM' : layout === 'versus' ? 'AB'[i] : NAMES[i];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 60% at 50% 58%, ${glow} 0%, ${THUMB.base} 78%)`,
        fontFamily: FONT_STACK.inter,
      }}
    >
      {fontsReady ? (
        <>
          <Title title={title} accent={accent} split={layout === 'split'} titleFont={titleFont} titleTop={titleTop} />

          {/* soft glow behind the images */}
          <div
            style={{
              position: 'absolute',
              pointerEvents: 'none',
              left: (x0 + x1) / 2 - glowW / 2,
              top: rowTop + rowH / 2 - glowH / 2,
              width: glowW,
              height: glowH,
              background:
                'radial-gradient(ellipse at center, rgba(60,150,255,.34) 0%, rgba(60,150,255,.14) 45%, rgba(60,150,255,0) 72%)',
            }}
          />

          {L.slots.map((s, i) => (
            <Subject
              key={i}
              src={images[i]}
              frame={frame}
              label={label(i)}
              box={{left: s.x, width: s.w, top: rowTop, height: rowH}}
            />
          ))}

          {four
            ? L.slots.map((s, i) => (
                <div
                  key={`lab${i}`}
                  style={{
                    position: 'absolute',
                    left: s.x,
                    width: s.w,
                    top: 585,
                    height: 90,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 64,
                    color: accent,
                  }}
                >
                  {'ABCD'[i]}
                </div>
              ))
            : null}

          {/* joiner between neighbouring items */}
          {joiner && L.slots.length > 1 && layout !== 'versus'
            ? L.slots.slice(0, -1).map((s, i) => {
                const b = (s.x + s.w + L.slots[i + 1].x) / 2;
                return (
                  <div
                    key={`join${i}`}
                    style={{
                      position: 'absolute',
                      zIndex: 5,
                      left: b - 40,
                      width: 80,
                      textAlign: 'center',
                      top: lt + lh / 2 - 67,
                      fontWeight: 700,
                      fontSize: 135,
                      lineHeight: 1,
                      color: accent,
                      textShadow: `0 0 0 #000, 4px 4px 0 #000, -3px -3px 0 ${THUMB.base}, 3px -3px 0 ${THUMB.base}, -3px 3px 0 ${THUMB.base}`,
                    }}
                  >
                    {joiner}
                  </div>
                );
              })
            : null}

          {/* operator (= / VS) and the big answer */}
          {L.op ? (
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                left: L.op.x,
                width: L.op.w,
                top: lt,
                height: lh,
                fontSize: L.op.fs ?? 130,
                fontWeight: 700,
                color: accent,
              }}
            >
              {layout === 'versus' ? (vs ?? L.op.t) : L.op.t}
            </div>
          ) : null}
          {L.q && answer ? (
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                left: L.q.x,
                width: L.q.w,
                top: lt,
                height: lh,
              }}
            >
              <span
                style={{
                  fontSize: L.q.fs,
                  fontWeight: 700,
                  color: THUMB.yellow,
                  lineHeight: 1,
                  textShadow: '0 20px 30px rgba(0,0,0,.45)',
                }}
              >
                {answer}
              </span>
            </div>
          ) : null}

          {/* thin frame around the whole thumbnail */}
          {border ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                boxSizing: 'border-box',
                border: `${borderWidth || 8}px solid ${borderColor || accent}`,
                pointerEvents: 'none',
                zIndex: 20,
              }}
            />
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
