// Quiz Matrix thumbnail, same style as ios-quiz-kit (navy glow, cyan frame, Anton headline, sticker cut-outs).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';

const CYAN = '#38E1FF';
const STICKER =
  'saturate(1.12) contrast(1.06) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) ' +
  'drop-shadow(4px 4px 0 #fff) drop-shadow(-4px -4px 0 #fff) drop-shadow(4px -4px 0 #fff) drop-shadow(-4px 4px 0 #fff) drop-shadow(10px 12px 0 #000)';

export type ThumbProps = {title: [string, string, string]; joiner?: string; images: string[]};

export const Thumb: React.FC<ThumbProps> = ({title, joiner, images}) => {
  const [handle] = useState(() => delayRender('Anton font'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const face = new FontFace('ThumbAnton', `url(${staticFile('thumbs/anton.woff2')})`);
    face.load().then(() => {
      (document.fonts as FontFaceSet & {add(f: FontFace): void}).add(face);
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return null;
  const text: React.CSSProperties = {
    position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'ThumbAnton', lineHeight: 1,
    color: '#fff', whiteSpace: 'nowrap', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill',
    filter: 'drop-shadow(8px 8px 0 #000)',
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 58%, #16264f 0%, #060814 78%)'}}>
      <div style={{position: 'absolute', left: 60, top: 120, width: 1160, height: 620, background: 'radial-gradient(ellipse, rgba(60,150,255,.34) 0%, rgba(60,150,255,0) 70%)'}} />
      <div style={{...text, top: 36, fontSize: 138}}>
        {title[0]} <span style={{color: CYAN}}>{title[1]}</span> {title[2]}
      </div>
      {images.map((src, i) => (
        <Img key={src} src={staticFile(src)} style={{position: 'absolute', ...(images.length === 3 ? {left: 45 + i * 405, width: 380} : {left: i ? 715 : 100, width: 465}), top: 212, height: 385, objectFit: 'contain', filter: STICKER}} />
      ))}
      {joiner ? <div style={{...text, top: 332, fontSize: 130, color: CYAN}}>{joiner}</div> : null}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: 'ThumbAnton', fontSize: 54, lineHeight: 1, letterSpacing: 3, color: '#060814', background: CYAN, padding: '10px 34px 13px', borderRadius: 18, boxShadow: '8px 9px 0 #000'}}>
          NEW YEAR 2027
        </div>
      </div>
      <AbsoluteFill style={{border: `8px solid ${CYAN}`, boxSizing: 'border-box'}} />
    </AbsoluteFill>
  );
};
