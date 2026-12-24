import React, {createContext, useContext} from 'react';
import {SPRING} from '../../../kit/motion';
import {IosBackground, glassPanel, layoutOf, levelStyle, ref, textStyle} from '../../theme';
import {clamp01, riseStyle, springIn, timeOf} from '../../screens/shared';
import {phaseAtTime, phaseProgress, type BonusRoundProps} from './contract';

export type BonusContextValue = {t: number; phase: string | undefined; progress: number} & Pick<BonusRoundProps, 'theme' | 'round' | 'manifest' | 'phases' | 'level'>;
const BonusContext = createContext<BonusContextValue | null>(null);

/** For the mechanic inside the wrapper: current phase, its progress and the clock. */
export const useBonus = (): BonusContextValue => {
  const v = useContext(BonusContext);
  if (!v) throw new Error('useBonus must be used inside <BonusWrapper>');
  return v;
};

export type BonusWrapperProps = BonusRoundProps & {
  /** Pill text (the format's word for a bonus round). Required: nothing is written here. */
  label: string;
  /** Pass-condition line shown in a chip once the pill has arrived. Optional. */
  condition?: string;
  /** Seconds the chip waits after the pill (default 0.25). */
  chipDelay?: number;
  /** Top-left slot for the format's HUD (for example the hearts pill). Bonus rounds never change it. */
  hud?: React.ReactNode;
  /** Top-centre slot for the countdown, mounted while the manifest's timer phase runs. */
  countdown?: (remainingSec: number) => React.ReactNode;
  /** Draw the level backdrop (default true). */
  backdrop?: boolean;
  children?: React.ReactNode;
};

/** Shared frame for every bonus round type: backdrop, bonus pill, pass-condition chip, optional HUD and countdown slots. */
export const BonusWrapper: React.FC<BonusWrapperProps> = ({theme, frame, round, manifest, phases, level, label, condition, chipDelay = 0.25, hud, countdown, backdrop = true, children}) => {
  const t = timeOf(theme, frame);
  const lv = levelStyle(theme, level);
  const L = layoutOf(theme);
  const r = (n: number) => ref(theme.canvas, n);
  const phase = phaseAtTime(manifest, phases, t);
  const progress = phase ? phaseProgress(phases, phase, t) : 0;
  const timerId = manifest.phases.find((p) => p.timer)?.id;
  const timer = timerId ? phases[timerId] : undefined;
  const pillIn = springIn(t, 0, SPRING.SMOOTH);
  const chipIn = springIn(t, chipDelay, SPRING.SMOOTH);
  const bonus = theme.quiz.color.bonus;
  return (
    <BonusContext.Provider value={{theme, t, phase, progress, round, manifest, phases, level}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        {backdrop ? <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={frame} /> : null}
        {hud ? <div style={{position: 'absolute', left: r(L.content.left), top: r(L.content.top)}}>{hud}</div> : null}
        {timer && countdown && t >= timer.from - 0.1 && t < timer.to + 0.2 ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: r(L.content.top), display: 'flex', justifyContent: 'center'}}>
            {countdown(Math.max(0, timer.to - Math.max(t, timer.from)))}
          </div>
        ) : null}
        <div style={{position: 'absolute', left: 0, right: 0, top: r(L.content.top + 56), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: r(10)}}>
          <div style={{...glassPanel(theme, theme.quiz.radius.pill, {accent: bonus, depth: 0.4}), ...riseStyle(pillIn, -r(16)), padding: `${r(8)}px ${r(26)}px`}}>
            <span style={{...textStyle(theme, 'label'), color: bonus, fontWeight: 700, letterSpacing: '0.08em'}}>{label}</span>
          </div>
          {condition ? (
            <div style={{...glassPanel(theme, theme.quiz.radius.pill, {depth: 0.4}), ...riseStyle(clamp01(chipIn), r(12)), padding: `${r(8)}px ${r(20)}px`}}>
              <span style={textStyle(theme, 'caption')}>{condition}</span>
            </div>
          ) : null}
        </div>
        {children}
      </div>
    </BonusContext.Provider>
  );
};
