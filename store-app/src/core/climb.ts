/* 무한 도전: 1층부터 연승으로 끝없이 올라가요. 10층마다 보스. */
import { POS_ORDER, TACTICS } from './data';
import type { Fighter } from './battle';
import { mixSeed, mulberry32, pick, randInt } from './rng';
import { randomName, spreadStats } from './player';

export const isBossFloor = (f: number) => f % 10 === 0;

export function floorPower(f: number): number {
  const n = f - 1;
  const base = 45 + 8 * n + 0.25 * Math.pow(n, 1.5);
  return Math.round(base * (isBossFloor(f) ? 1.2 : 1));
}

export function floorReward(f: number): number {
  return (20 + 5 * f) * (isBossFloor(f) ? 3 : 1);
}

/** 그 층의 상대 — 주(weekKey)마다 상대가 바뀌어요 */
export function floorOpponent(f: number, weekKey: string): Fighter & { portrait: number } {
  const rng = mulberry32(mixSeed('climb', weekKey, f));
  const pos = pick(rng, POS_ORDER);
  const power = floorPower(f);
  return {
    name: isBossFloor(f) ? `${f}층 보스 ${randomName(rng)}` : randomName(rng),
    pos,
    stats: spreadStats(pos, power, rng),
    power,
    tactic: (pick(rng, TACTICS)).id,
    portrait: isBossFloor(f) ? randInt(rng, 5, 8) : 9 + randInt(rng, 0, 7),
  };
}

/** 체크포인트: 최고 층 10층 전(10단위)부터 다시 시작할 수 있어요 */
export function checkpointFloor(best: number): number {
  if (best < 11) return 1;
  return Math.floor((best - 10) / 10) * 10 + 1;
}
