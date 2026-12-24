import React from 'react';
import {idleDrift} from '../../../kit/motion';
import {rgba} from '../../../kit/tokens';
import {backdropFromAccent, refFrame, type QuizTheme} from '../../theme';
import {useFxClock} from './clock';

export interface AuroraWallpaperProps {
  theme: QuizTheme;
  /** Hex accent of the level (from levelStyle). The only colour used. */
  accent: string;
  /** CSS background of the level (from levelStyle). Derived from the accent when absent. */
  background?: string;
  /** Pass the VIDEO frame (segment start + local frame) so the drift carries across segments instead of restarting. */
  frame?: number;
}

/** One slow loop per minute. */
export const AURORA_LOOP_SECONDS = 60;
const ORB_ALPHA = 0.13;
/** Orb centre (% of the frame), size (reference units) and drift amplitude (% of the frame). Phases in radians. */
const ORBS = [
  {x: 16, y: 86, size: 980, ampX: 6, ampY: 5, phX: 0, phY: 1},
  {x: 86, y: 30, size: 860, ampX: 6, ampY: 6, phX: 2, phY: 3},
] as const;
const phaseSeconds = (rad: number): number => (rad / (2 * Math.PI)) * AURORA_LOOP_SECONDS;

/** The dark level wallpaper: the level background plus two faint accent orbs drifting on one slow loop. */
export const AuroraWallpaper: React.FC<AuroraWallpaperProps> = ({theme, accent, background, frame}) => {
  const {seconds, u} = useFxClock(theme, frame);
  const rf = refFrame(theme.canvas);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: background ?? backdropFromAccent(accent)}}>
      {ORBS.map((o, i) => {
        const x = o.x + o.ampX * idleDrift(seconds + phaseSeconds(o.phX), AURORA_LOOP_SECONDS);
        const y = o.y + o.ampY * idleDrift(seconds + phaseSeconds(o.phY), AURORA_LOOP_SECONDS);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ((x / 100) * rf.w - o.size / 2) * u,
              top: ((y / 100) * rf.h - o.size / 2) * u,
              width: o.size * u,
              height: o.size * u,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${rgba(accent, ORB_ALPHA)} 0%, transparent 68%)`,
            }}
          />
        );
      })}
    </div>
  );
};
