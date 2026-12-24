import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {IosBackground, layoutOf, levelStyle, ref, type QuizTheme} from '../../quiz/theme';
import {
  ChipStack, DidYouKnowCard, FrostCard, LivesPill, LockNotification, NotificationBanner, PointsPill, ProgressDots, QuizMatrixBadge,
  ReminderCard, ScoreHud, SourceLine, StatusPill, StrokeIcon,
} from '../../quiz/components/hud';
import {HUD_DEMO as D} from './episode';

/** Every HUD piece on one backdrop, each at its own time. Pure function of the frame. */
export const HudDemo: React.FC<{theme: QuizTheme; level?: number; frame?: number}> = ({theme, level = 0, frame}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const L = layoutOf(theme);
  const lv = levelStyle(theme, level);
  const levels = theme.quiz.levels;
  const colorOf = (i: number) => levels[Math.min(levels.length - 1, Math.floor((i / D.dots.total) * 3))].accent;
  const r = (n: number) => ref(theme.canvas, n);
  const cx = L.frame.w / 2;
  const portrait = theme.quiz.orientation === 'portrait';
  const row = (i: number) => L.content.top + 70 + i * (portrait ? 78 : 62);
  return (
    <AbsoluteFill>
      <IosBackground theme={theme} accent={lv.accent} background={lv.background} frame={f} />
      <LivesPill theme={theme} frame={f} count={D.lives.count} label={D.lives.label} at={D.lives.at} left={L.safeX} top={L.content.top} accent={lv.accent} />
      <ScoreHud theme={theme} frame={f} score={D.score.to} from={D.score.from} at={D.score.at} total={D.score.total} />
      <div style={{position: 'absolute', left: r(L.safeX), top: r(row(1)), display: 'flex', gap: r(16), alignItems: 'center'}}>
        <StatusPill theme={theme} frame={f} at={0.6} tint={levels[0].accent} {...D.pills.streak} />
        <StatusPill theme={theme} frame={f} at={0.8} tint={levels[1].accent} filled icon="dot" {...D.pills.badge} />
        <StatusPill theme={theme} frame={f} at={1} tint={theme.quiz.color.gold} icon="bolt" {...D.pills.fast} />
        <StrokeIcon theme={theme} name="bell" size={30} />
      </div>
      <div style={{position: 'absolute', left: r(cx - 100), top: r(row(2))}}>
        <PointsPill theme={theme} frame={f} starts={D.pointsPill.starts} end={D.pointsPill.end} accent={lv.accent} />
      </div>
      <ProgressDots theme={theme} index={D.dots.index} total={D.dots.total} colorOf={colorOf} at={{x: cx, y: row(4)}} size={L.content.w * 0.8} />
      <div style={{position: 'absolute', left: r(L.safeX), top: r(row(5))}}>
        <FrostCard theme={theme} frame={f} at={0.5} accent={lv.accent} width={240} padding={14}>
          <div style={{color: theme.quiz.color.text.primary, fontFamily: theme.quiz.font.text, fontSize: r(22)}}>FrostCard</div>
        </FrostCard>
      </div>
      <ChipStack theme={theme} frame={f} lines={D.chips.map((c, i) => ({...c, accent: levels[i % levels.length].accent}))} stagger={0.12} at={2} dur={3} outSec={0.3} box={{left: cx, top: row(5), width: L.content.w / 2 - 20, height: 120}} />
      <DidYouKnowCard theme={theme} frame={f} at={5} dur={3} outSec={0.3} left={L.safeX} top={row(7)} accent={lv.accent} {...D.card} />
      <ReminderCard theme={theme} frame={f} at={5.5} dur={2.5} outSec={0.3} accent={lv.accent} x={cx} top={row(6)} text={D.reminder.text} />
      <NotificationBanner theme={theme} frame={f} at={8} slideSec={0.5} accent={lv.accent} title={D.banner.title} />
      <SourceLine theme={theme} frame={f} at={8.5} inSec={0.4} top={L.frame.h - L.safeBottom - 24} text={D.source} />
      <div style={{position: 'absolute', right: r(L.safeX), bottom: r(L.safeBottom)}}>
        <QuizMatrixBadge theme={theme} frame={f} since={0.3} height={L.hudH} {...D.brand} />
      </div>
      <LockNotification theme={theme} frame={f} at={10} level={level} {...D.lock}>
        <AbsoluteFill style={{background: lv.wallpaper[1]}} />
      </LockNotification>
    </AbsoluteFill>
  );
};
