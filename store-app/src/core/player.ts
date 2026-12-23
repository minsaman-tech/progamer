import { GEAR_COSTS, GEAR_IDS, GRADE_BONUS, GRADE_NAMES, NAME_A, NAME_B, POS_ORDER, STAT_IDS, posDef } from './data';
import { mulberry32, mixSeed, pick, randInt, type Rng } from './rng';
import type { Gear, PlayerCard, PosId, Stats, TeamSnapshot } from './types';

export function baseStats(pos: PosId, base = 12): Stats {
  const s: Stats = { reflex: base, aim: base, strategy: base, mental: base, hp: base };
  const b = posDef(pos).bonus;
  for (const k of STAT_IDS) s[k] += b[k] ?? 0;
  return s;
}

export function gearBonus(gear: Gear): number {
  return GEAR_IDS.reduce((t, g) => t + (GRADE_BONUS[gear[g]] ?? 0), 0);
}

export function statSum(stats: Stats): number {
  return STAT_IDS.reduce((t, k) => t + stats[k], 0);
}

/** 전투력 = 능력치 합 + 장비 보너스 (기존 토스 버전과 같은 공식) */
export function playerPower(p: PlayerCard, gear: Gear): number {
  return statSum(p.stats) + gearBonus(gear);
}

export function teamPower(t: Pick<TeamSnapshot, 'players' | 'gear'>): number {
  return t.players.reduce((s, p) => s + playerPower(p, t.gear), 0);
}

/** 능력치 +2 비용 */
export function statCost(v: number): number {
  return Math.round(40 + v * 3 + 0.25 * v * v);
}

export function gearCost(level: number): number | null {
  return level >= GRADE_NAMES.length - 1 ? null : (GEAR_COSTS[level] ?? null);
}

export function emptyGear(): Gear {
  return { keyboard: 0, mouse: 0, headset: 0, chair: 0 };
}

export function randomName(rng: Rng): string {
  return pick(rng, NAME_A) + pick(rng, NAME_B);
}

/** 정해진 능력치 합(target)이 되도록 포지션 성향을 살려 능력치를 나눠요 */
export function spreadStats(pos: PosId, target: number, rng: Rng): Stats {
  const s = baseStats(pos, 1);
  const weights = STAT_IDS.map((k) => 1 + (posDef(pos).bonus[k] ?? 0) * 0.25 + rng() * 0.6);
  const wsum = weights.reduce((a, b) => a + b, 0);
  let remaining = Math.max(0, Math.round(target) - statSum(s));
  STAT_IDS.forEach((k, i) => {
    const add = Math.floor((remaining * (weights[i] as number)) / wsum);
    s[k] += add;
  });
  let left = Math.max(0, Math.round(target) - statSum(s));
  let i = 0;
  while (left > 0) {
    s[STAT_IDS[i % 5] as keyof Stats] += 1;
    left--;
    i++;
  }
  return s;
}

/** 시작 팀: 에이스(고른 포지션) + 루키 4명 */
export function starterRoster(acePos: PosId, aceName: string, seed: number): PlayerCard[] {
  const rng = mulberry32(seed);
  return POS_ORDER.map((pos, i) => {
    const isAce = pos === acePos;
    const stats = isAce ? baseStats(pos) : baseStats(pos, 10);
    return {
      id: `p${i}-${seed.toString(36)}`,
      name: isAce ? aceName : randomName(rng),
      pos,
      stats,
      portrait: isAce ? 0 : 9 + randInt(rng, 0, 7),
    };
  });
}

/** 매일 바뀌는 스카우트 후보 3명 — 무작위 뽑기가 아니라 '보이는 그대로 사는' 방식이에요 */
export interface ScoutOffer {
  player: PlayerCard;
  price: number;
}
export function scoutOffers(dayKey: string, ownerId: string, players: PlayerCard[], gear: Gear): ScoutOffer[] {
  const rng = mulberry32(mixSeed('scout', dayKey, ownerId));
  const avg = players.reduce((s, p) => s + statSum(p.stats), 0) / Math.max(1, players.length);
  const out: ScoutOffer[] = [];
  const used = new Set<PosId>();
  while (out.length < 3) {
    const pos = pick(rng, POS_ORDER);
    if (used.has(pos)) continue;
    used.add(pos);
    const mult = 1.04 + rng() * 0.12;
    const target = Math.round(avg * mult) + 2;
    const player: PlayerCard = {
      id: `s-${dayKey}-${pos}`,
      name: randomName(rng),
      pos,
      stats: spreadStats(pos, target, rng),
      portrait: 9 + randInt(rng, 0, 7),
    };
    const price = Math.round((target * 22 + gearBonus(gear) * 4) / 10) * 10;
    out.push({ player, price });
  }
  return out;
}
