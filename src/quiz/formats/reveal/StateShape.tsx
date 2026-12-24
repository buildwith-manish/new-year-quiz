import React from 'react';
import {STATES_GEO} from './types';

export type StateShapeProps = {
  path: string;
  size: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
};

export const StateShape: React.FC<StateShapeProps> = ({
  path,
  size,
  fill,
  stroke = 'rgba(255,255,255,0.45)',
  strokeWidth = 10,
}) => (
  <svg width={size} height={size} viewBox={`0 0 ${STATES_GEO.shapeBox} ${STATES_GEO.shapeBox}`} style={{display: 'block'}}>
    <path d={path} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);
