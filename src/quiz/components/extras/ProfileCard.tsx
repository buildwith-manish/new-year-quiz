/**
 * ProfileCard and ProfilePair: a contact-style card with an initials avatar and the name. No portrait, no art.
 * The name comes from props; the initials are derived from it. Avatar colour is `tint`, else a muted hue derived from the name.
 */
import React from 'react';
import {glassPanel, ref, textStyle} from '../../theme';
import {appear, timeOf} from './motion';
import {hash01, initialsOf} from './util';
import type {ExtraBase} from './types';

export interface ProfileCardProps extends ExtraBase {
  name: string;
  /** Avatar colour. Default: a muted hue derived from the name. */
  tint?: string;
  width?: number;
  /** Avatar diameter. */
  avatar?: number;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({theme, frame, at, accent, name, tint, width = 280, avatar = 107}) => {
  const r = (n: number) => ref(theme.canvas, n);
  const {color, radius} = theme.quiz;
  const bg = tint ?? `hsl(${Math.round(hash01(name) * 360)} 45% 42%)`;
  return (
    <div
      style={{
        ...glassPanel(theme, radius.card, {accent}),
        width: r(width),
        padding: r(24),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: r(16),
        ...appear(theme, timeOf(theme, frame), at),
      }}
    >
      <div style={{width: r(avatar), height: r(avatar), borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
        <span style={{...textStyle(theme, 'title', {color: color.text.primary}), fontSize: r(avatar * 0.4)}}>{initialsOf(name)}</span>
      </div>
      <div style={{...textStyle(theme, 'body'), textAlign: 'center'}}>{name}</div>
    </div>
  );
};

export interface ProfilePairProps extends ExtraBase {
  a: string;
  b: string;
  /** Seconds between the two cards entering. Default: the theme's tight stagger. */
  stagger?: number;
  gap?: number;
  width?: number;
  avatar?: number;
}

export const ProfilePair: React.FC<ProfilePairProps> = ({a, b, stagger, gap = 32, ...card}) => (
  <div style={{display: 'flex', gap: ref(card.theme.canvas, gap), alignItems: 'flex-start'}}>
    <ProfileCard {...card} name={a} />
    <ProfileCard {...card} name={b} at={card.at + (stagger ?? card.theme.motion.stagger.tight)} />
  </div>
);
