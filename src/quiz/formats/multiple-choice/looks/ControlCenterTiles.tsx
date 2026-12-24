import React from 'react';
import {glassPanel, ref, textStyle, type QuizTheme} from '../../../theme';

export type ControlCenterTile = {
  label: string;
  active?: boolean;
  accent?: string;
};

export type ControlCenterTilesProps = {
  theme: QuizTheme;
  tiles: readonly ControlCenterTile[];
  accent: string;
};

export const ControlCenterTiles: React.FC<ControlCenterTilesProps> = ({theme, tiles, accent}) => {
  const px = (n: number) => ref(theme.canvas, n);
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: px(14), width: '100%'}}>
      {tiles.map((tile, i) => {
        const col = tile.accent ?? accent;
        return (
          <div
            key={i}
            style={{
              ...glassPanel(theme, 20, {accent: tile.active ? col : undefined, depth: 0.5}),
              padding: `${px(16)}px ${px(20)}px`,
              background: tile.active ? `${col}33` : 'rgba(255,255,255,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{...textStyle(theme, 'body'), color: theme.quiz.color.text.primary}}>{tile.label}</span>
            <span
              style={{
                width: px(12),
                height: px(12),
                borderRadius: 999,
                background: tile.active ? col : 'rgba(255,255,255,0.2)',
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
