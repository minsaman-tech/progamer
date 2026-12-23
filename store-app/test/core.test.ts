import { describe, expect, it } from 'vitest';
import { duel, estimateWin, fighterOf, soloMatch, teamMatch } from '../src/core/battle';
import { catalog } from '../src/core/catalog';
import { checkpointFloor, floorOpponent, floorPower, isBossFloor } from '../src/core/climb';
import { applyRating, newRating, seasonResetRating, tierOf } from '../src/core/rating';
import { baseStats, scoutOffers, starterRoster, teamPower } from '../src/core/player';
import { kstDayKey, seasonIndex, seasonStart, weekKey, weekStart } from '../src/core/time';
import { makeBotTeam } from '../src/services/mockBackend';
import type { TeamSnapshot } from '../src/core/types';

const team = (seed: number, rating = 1000): TeamSnapshot => makeBotTeam(seed, rating, 400, 1000);

describe('전투 계산', () => {
  it('같은 시드면 결과가 똑같아요 (서버 재계산 가능)', () => {
    const a = team(1), b = team(2);
    const r1 = soloMatch(a, b, 777), r2 = soloMatch(a, b, 777);
    expect(r1).toEqual(r2);
    expect(teamMatch(a, b, 9)).toEqual(teamMatch(a, b, 9));
  });
  it('최대 14턴 안에 끝나고 체력은 0~100', () => {
    for (let s = 0; s < 200; s++) {
      const r = soloMatch(team(s), team(s + 1000), s);
      expect(r.turns).toBeLessThanOrEqual(14);
      expect(r.hpA).toBeGreaterThanOrEqual(0); expect(r.hpA).toBeLessThanOrEqual(100);
      expect(r.hpB).toBeGreaterThanOrEqual(0); expect(r.hpB).toBeLessThanOrEqual(100);
    }
  });
  it('전투력이 같으면 승률이 반반 근처예요 (양쪽 대칭)', () => {
    const f = { name: 'A', pos: 'dealer' as const, stats: baseStats('dealer'), power: 66, tactic: 'attack' as const };
    const g = { ...f, name: 'B' };
    let w = 0;
    for (let i = 0; i < 2000; i++) if (duel(f, g, i).winner === 'a') w++;
    expect(w / 2000).toBeGreaterThan(0.42);
    expect(w / 2000).toBeLessThan(0.58);
  });
  it('전투력이 30% 높으면 대부분 이겨요', () => {
    const f = { name: 'A', pos: 'tanker' as const, stats: baseStats('tanker'), power: 130, tactic: 'defense' as const };
    const g = { name: 'B', pos: 'tanker' as const, stats: baseStats('tanker'), power: 100, tactic: 'defense' as const };
    expect(estimateWin(f, g, 5, 200)).toBeGreaterThan(80);
  });
  it('전술 상성: 같은 전투력이면 상성 우위가 대체로 이기고, 전투력 15% 차이는 상성으로 못 뒤집어요', () => {
    const pairs = [['attack', 'rush'], ['rush', 'defense'], ['defense', 'attack']] as const;
    const poses = ['dealer', 'tanker', 'support', 'jungle', 'sniper'] as const;
    for (const [a, b] of pairs) {
      let even = 0, under = 0;
      for (const pos of poses) {
        const st = baseStats(pos);
        even += estimateWin({ name: 'x', pos, stats: st, power: 80, tactic: a }, { name: 'y', pos, stats: st, power: 80, tactic: b }, 3, 300);
        under += estimateWin({ name: 'x', pos, stats: st, power: 80, tactic: a }, { name: 'y', pos, stats: st, power: 92, tactic: b }, 4, 300);
      }
      expect(even / poses.length).toBeGreaterThan(55);
      expect(under / poses.length).toBeLessThan(40);
    }
  });
  it('팀전은 5판 중 3판 이상 이긴 쪽이 이겨요', () => {
    const r = teamMatch(team(3), team(4), 12);
    expect(r.lanes).toHaveLength(5);
    expect(r.winsA + r.winsB).toBe(5);
    expect(r.winner === 'a').toBe(r.winsA >= 3);
  });
});

describe('레이팅·티어', () => {
  it('비슷한 상대를 이기면 배치 중엔 20점, 그 뒤엔 12점 올라요', () => {
    expect(applyRating(newRating(), 1000, true).delta).toBe(20);
    const after = { r: 1000, games: 10, wins: 5, peak: 1000 };
    expect(applyRating(after, 1000, true).delta).toBe(12);
    expect(applyRating(after, 1000, false).delta).toBe(-12);
  });
  it('훨씬 강한 상대에게 져도 최소 1점은 내려가요', () => {
    expect(applyRating({ r: 1000, games: 20, wins: 0, peak: 1000 }, 2000, false).delta).toBe(-1);
  });
  it('티어 경계', () => {
    expect(tierOf(1099).id).toBe('bronze');
    expect(tierOf(1100).id).toBe('silver');
    expect(tierOf(1550).id).toBe('diamond');
    expect(tierOf(1750).id).toBe('master');
    expect(tierOf(1750, 50).id).toBe('challenger');
    expect(tierOf(1750, 150).id).toBe('master');
  });
  it('시즌 초기화는 1000점 쪽으로 절반', () => {
    expect(seasonResetRating(1600)).toBe(1300);
    expect(seasonResetRating(800)).toBe(900);
  });
});

describe('시간(한국 시간)', () => {
  it('주 시작은 월요일 0시 KST', () => {
    const wed = Date.UTC(2027, 0, 6, 3); // 2027-01-06 수 12시 KST
    expect(kstDayKey(weekStart(wed))).toBe('2027-01-04');
    expect(weekKey(Date.UTC(2027, 0, 3, 14, 59))).toBe('2026-12-28'); // 일요일 23:59 KST
    expect(weekKey(Date.UTC(2027, 0, 3, 15, 0))).toBe('2027-01-04'); // 월요일 0시 KST
  });
  it('시즌은 4주씩', () => {
    expect(seasonIndex(seasonStart(0))).toBe(0);
    expect(seasonIndex(seasonStart(1) - 1)).toBe(0);
    expect(seasonIndex(seasonStart(1))).toBe(1);
    expect(seasonIndex(seasonStart(0) - 30 * 86_400_000)).toBe(0); // 기준일 전은 시즌 1로 묶음
  });
});

describe('무한 도전', () => {
  it('층이 오를수록 강해지고 끝이 없어요', () => {
    let prev = 0;
    for (let f = 1; f <= 500; f++) {
      const p = floorPower(f) / (isBossFloor(f) ? 1.2 : 1);
      expect(p).toBeGreaterThan(prev);
      prev = p;
    }
    expect(floorPower(10)).toBeGreaterThan(floorPower(11) * 0.9);
  });
  it('같은 주에는 같은 층에서 같은 상대', () => {
    expect(floorOpponent(7, '2027-01-04')).toEqual(floorOpponent(7, '2027-01-04'));
  });
  it('체크포인트', () => {
    expect(checkpointFloor(5)).toBe(1);
    expect(checkpointFloor(25)).toBe(11);
    expect(checkpointFloor(40)).toBe(31);
  });
  it('시작 에이스는 1층을 대체로 이겨요', () => {
    const roster = starterRoster('dealer', '나', 1);
    const ace = fighterOf(roster[0]!, { gear: { keyboard: 0, mouse: 0, headset: 0, chair: 0 }, tactic: 'attack' });
    expect(estimateWin(ace, floorOpponent(1, '2027-01-04'), 1, 200)).toBeGreaterThan(70);
  });
});

describe('상품·스카우트', () => {
  it('상품 아이디는 겹치지 않고, 능력치를 파는 상품이 없어요', () => {
    const c = catalog(0);
    expect(new Set(c.map((p) => p.id)).size).toBe(c.length);
    for (const p of c) expect(Object.keys(p.grant).every((k) => ['gem', 'coin', 'cosmetics', 'flags'].includes(k))).toBe(true);
  });
  it('스카우트 후보는 그날 3명, 포지션이 서로 다르고 날마다 바뀌어요', () => {
    const roster = starterRoster('support', '나', 2);
    const g = { keyboard: 0, mouse: 0, headset: 0, chair: 0 };
    const a = scoutOffers('2027-01-04', 'u1', roster, g);
    const b = scoutOffers('2027-01-05', 'u1', roster, g);
    expect(a).toHaveLength(3);
    expect(new Set(a.map((o) => o.player.pos)).size).toBe(3);
    expect(a).toEqual(scoutOffers('2027-01-04', 'u1', roster, g));
    expect(a).not.toEqual(b);
  });
  it('AI 팀 전투력은 기준 전투력 근처', () => {
    const t = makeBotTeam(5, 1000, 400, 1000);
    expect(teamPower(t)).toBeGreaterThan(300);
    expect(teamPower(t)).toBeLessThan(520);
  });
});
