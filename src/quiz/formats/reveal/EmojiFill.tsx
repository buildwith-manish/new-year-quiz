import React from 'react';
import {STATES_GEO} from './types';

export type EmojiFillProps = {
  path: string;
  emoji: string;
  size: number;
  clipId: string;
  stroke?: string;
};

export const EmojiFill: React.FC<EmojiFillProps> = ({
  path,
  emoji,
  size,
  clipId,
  stroke = 'rgba(255,255,255,0.55)',
}) => {
  const box = STATES_GEO.shapeBox;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} style={{display: 'block'}}>
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
        <pattern id={`${clipId}-pat`} width="120" height="120" patternUnits="userSpaceOnUse">
          <text x="60" y="78" textAnchor="middle" fontSize="72">
            {emoji}
          </text>
        </pattern>
      </defs>
      <rect width={box} height={box} fill={`url(#${clipId}-pat)`} clipPath={`url(#${clipId})`} />
      <path d={path} fill="none" stroke={stroke} strokeWidth={12} strokeLinejoin="round" />
    </svg>
  );
};
