import React from 'react';
import {glassPanel, ref, type QuizTheme} from '../../theme';
import {STATES_GEO} from './types';

export type MiniMapProps = {
  theme: QuizTheme;
  highlightFips: string;
  accent: string;
  width?: number;
};

export const MiniMap: React.FC<MiniMapProps> = ({theme, highlightFips, accent, width = 220}) => {
  const px = (n: number) => ref(theme.canvas, n);
  const [vbW, vbH] = STATES_GEO.miniBox;
  const w = px(width);
  const h = (w * vbH) / vbW;

  return (
    <div style={{...glassPanel(theme, 18, {accent, depth: 0.6}), padding: px(10)}}>
      <svg width={w} height={h} viewBox={`0 0 ${vbW} ${vbH}`} style={{display: 'block'}}>
        {STATES_GEO.states.map((s) =>
          s.mini ? (
            <path
              key={s.fips}
              d={s.mini}
              fill={s.fips === highlightFips ? accent : 'rgba(255,255,255,0.14)'}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1.5}
            />
          ) : null,
        )}
      </svg>
    </div>
  );
};
