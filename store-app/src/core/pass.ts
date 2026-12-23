/* 시즌 패스: 30레벨, 레벨당 경험치 100. 무료 줄과 프리미엄 줄. */
import type { Grant } from './catalog';

export const PASS_LEVELS = 30;
export const PASS_XP_PER_LEVEL = 100;

export interface PassReward {
  level: number;
  free: Grant;
  premium: Grant;
}

export const PASS_REWARDS: PassReward[] = Array.from({ length: PASS_LEVELS }, (_, i) => {
  const level = i + 1;
  const free: Grant = level % 5 === 0 ? { gem: 50 } : { coin: 300 };
  const premium: Grant = { gem: level === 1 ? 130 : 30 };
  if (level === 10) premium.cosmetics = ['uni_pass_aurora'];
  if (level === 20) premium.cosmetics = ['uni_pass_sunset'];
  if (level === 30) premium.cosmetics = ['frame_pass'];
  return { level, free, premium };
});

export function passLevel(xp: number): number {
  return Math.min(PASS_LEVELS, Math.floor(xp / PASS_XP_PER_LEVEL));
}

export const XP = { soloLoss: 15, soloWin: 25, teamLoss: 20, teamWin: 30, climbFloor: 5, climbRunCap: 50, mission: 30 };
