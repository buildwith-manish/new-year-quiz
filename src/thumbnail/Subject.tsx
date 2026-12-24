import React, {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, getRemotionEnvironment, staticFile} from 'remotion';

export type FrameStyle = 'cutout' | 'card';

const CUTOUT_FILTER =
  'saturate(1.12) contrast(1.06) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) ' +
  'drop-shadow(4px 4px 0 #fff) drop-shadow(-4px -4px 0 #fff) drop-shadow(4px -4px 0 #fff) drop-shadow(-4px 4px 0 #fff) drop-shadow(10px 12px 0 #000)';

/** Paths from public/ (e.g. "thumbs/1.png") or full URLs / data URIs. */
export const resolveSrc = (p: string) => (/^(https?:|data:|blob:)/.test(p) ? p : staticFile(p));

type SubjectProps = {
  src?: string;
  frame: FrameStyle;
  label: string;
  box: {left: number; width: number; top: number; height: number};
};

/**
 * One subject image.
 * cutout = transparent PNG with white outline + hard shadow; card = opaque photo/logo in a white-bordered tile.
 * In Studio a missing image shows a dashed placeholder; in a real render it stops with a clear error.
 */
export const Subject: React.FC<SubjectProps> = ({src, frame, label, box}) => {
  const [handle] = useState(() => delayRender(`Loading ${src ?? 'image'}`));
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>(src ? 'loading' : 'error');

  useEffect(() => {
    if (status === 'loading') return;
    continueRender(handle);
    if (status === 'error' && getRemotionEnvironment().isRendering) {
      cancelRender(new Error(`Thumbnail image missing: ${src ?? '(no path)'}. Put it in public/.`));
    }
  }, [status, handle, src]);

  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...box,
      }}
    >
      {src && status !== 'error' ? (
        <img
          src={resolveSrc(src)}
          onLoad={() => setStatus('ok')}
          onError={() => setStatus('error')}
          style={
            frame === 'card'
              ? {
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  boxSizing: 'border-box',
                  border: '8px solid #fff',
                  borderRadius: 34,
                  boxShadow: '10px 12px 0 #000',
                  background: '#fff',
                  filter: 'saturate(1.12) contrast(1.06)',
                }
              : {width: '100%', height: '100%', objectFit: 'contain', filter: CUTOUT_FILTER}
          }
        />
      ) : null}
      {status !== 'ok' ? (
        <div
          style={{
            position: 'absolute',
            inset: 20,
            border: '3px dashed rgba(255,255,255,.3)',
            borderRadius: 28,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: '.2em',
            color: 'rgba(255,255,255,.4)',
            textAlign: 'center',
          }}
        >
          <div>{label}</div>
          <div style={{fontSize: 20, letterSpacing: '.05em'}}>{src ?? ''}</div>
        </div>
      ) : null}
    </div>
  );
};
