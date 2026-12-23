import { describe, expect, it } from 'vitest';
import { seasonPassId } from '../src/core/catalog';
import { seasonStart } from '../src/core/time';
import {
  applyRankedResult, buyCosmetic, canBuy, claimMission, claimPass, claimSeasonReward, createGame, gemRefillEnergy, grantPurchase,
  hireScout, migrate, offlinePending, restoreOwnership, revokePurchase, spendEnergy, syncEnergy, tick, upgradeGear, upgradeStat,
} from '../src/game/state';
import { scoutOffers } from '../src/core/player';
import { validateName } from '../src/game/names';
import { catalog } from '../src/core/catalog';

const T0 = seasonStart(0) + 3 * 86_400_000 + 3_600_000; // 시즌 1 사흘째
const make = () => createGame({ accountId: 'u1', teamName: '네온 울브즈', aceName: '페이커지망생', acePos: 'dealer', now: T0 });

describe('게임 상태', () => {
  it('새 팀은 포지션 5개를 하나씩 채우고 에이스가 고른 포지션이에요', () => {
    const s = make();
    expect(new Set(s.players.map((p) => p.pos)).size).toBe(5);
    expect(s.players.find((p) => p.id === s.aceId)!.pos).toBe('dealer');
    expect(migrate(JSON.parse(JSON.stringify(s)))).not.toBeNull();
    expect(migrate({ version: 99 })).toBeNull();
  });
  it('경기권: 쓰면 줄고 15분마다 1장 회복, 시계를 되돌려도 안전', () => {
    const s = make();
    for (let i = 0; i < 5; i++) expect(spendEnergy(s, T0)).toBe(true);
    expect(spendEnergy(s, T0)).toBe(false);
    syncEnergy(s, T0 + 31 * 60_000);
    expect(s.energy).toBe(2);
    syncEnergy(s, T0 - 3_600_000);
    expect(s.energy).toBe(2);
  });
  it('같은 거래 번호는 한 번만 지급해요', () => {
    const s = make();
    const g0 = s.gem;
    expect(grantPurchase(s, 'gems_550', 'tx1').ok).toBe(true);
    expect(grantPurchase(s, 'gems_550', 'tx1').ok).toBe(false);
    expect(s.gem).toBe(g0 + 550);
  });
  it('스타터 팩은 한 번만, 복원은 권한만 다시 주고 재화는 안 줘요', () => {
    const s = make();
    const starter = catalog(s.seasonIdx).find((p) => p.id === 'starter_pack')!;
    expect(grantPurchase(s, 'starter_pack', 'a').ok).toBe(true);
    expect(canBuy(s, starter)).toBe(false);
    const gem = s.gem;
    const fresh = make();
    restoreOwnership(fresh, 'starter_pack');
    expect(fresh.owned.cosmetics).toContain('uni_rookie_neon');
    expect(fresh.gem).toBe(make().gem);
    expect(gem).toBeGreaterThan(fresh.gem);
  });
  it('시즌 패스: 구매하면 프리미엄 줄 열림, 레벨 넘게는 못 받음, 환불하면 닫힘', () => {
    const s = make();
    expect(grantPurchase(s, seasonPassId(s.seasonIdx), 'p1').ok).toBe(true);
    expect(s.pass.premium).toBe(true);
    expect(claimPass(s, 1, 'premium')).toBe(false); // 아직 레벨 0
    s.pass.xp = 250;
    expect(claimPass(s, 1, 'premium')).toBe(true);
    expect(claimPass(s, 1, 'premium')).toBe(false);
    expect(claimPass(s, 3, 'free')).toBe(false);
    expect(claimPass(s, 2, 'free')).toBe(true);
    revokePurchase(s, seasonPassId(s.seasonIdx));
    expect(s.pass.premium).toBe(false);
  });
  it('광고 제거 복원', () => {
    const s = make();
    expect(restoreOwnership(s, 'remove_ads')).toBe(true);
    expect(s.owned.flags).toContain('remove_ads');
    expect(restoreOwnership(s, 'gems_80')).toBe(false); // 소모형은 복원 안 됨
  });
  it('젬 환불 회수는 0 아래로 내려가지 않아요', () => {
    const s = make();
    grantPurchase(s, 'gems_80', 'x');
    s.gem = 30;
    revokePurchase(s, 'gems_80');
    expect(s.gem).toBe(0);
  });
  it('젬 편의 기능은 하루 상한이 있어요', () => {
    const s = make();
    s.gem = 1000;
    expect(gemRefillEnergy(s, T0).ok).toBe(true);
    expect(gemRefillEnergy(s, T0).ok).toBe(true);
    expect(gemRefillEnergy(s, T0).ok).toBe(false);
    tick(s, T0 + 86_400_000);
    expect(gemRefillEnergy(s, T0 + 86_400_000).ok).toBe(true);
  });
  it('강화·미션', () => {
    const s = make();
    s.coin = 100000;
    expect(upgradeStat(s, s.aceId, 'aim')).toBe(true);
    expect(upgradeGear(s, 'mouse')).toBe(true);
    expect(upgradeGear(s, 'mouse')).toBe(true);
    expect(claimMission(s, 'm_up3')).toBe(true);
    expect(claimMission(s, 'm_up3')).toBe(false);
    expect(claimMission(s, 'm_win2')).toBe(false);
  });
  it('시즌이 바뀌면 최고 티어 보상이 생기고 레이팅이 절반 초기화돼요', () => {
    const s = make();
    s.rating.solo = { r: 1600, games: 40, wins: 25, peak: 1620 };
    const n = tick(s, seasonStart(1) + 1000);
    expect(n.seasonEnded?.tier).toBe('다이아');
    expect(s.rating.solo.r).toBe(1300);
    expect(s.pass.premium).toBe(false);
    expect(claimSeasonReward(s, 0)).toBe(true);
    expect(s.owned.cosmetics).toContain('frame_diamond');
    expect(claimSeasonReward(s, 0)).toBe(false);
  });
  it('랭크 결과 반영', () => {
    const s = make();
    const r = applyRankedResult(s, 'team', '상대', 1000, true, true, '3:2', T0);
    expect(r.delta).toBe(20);
    expect(s.rating.team.r).toBe(1020);
    expect(s.day.wins).toBe(1);
  });
  it('연습 수익은 상한 시간까지만', () => {
    const s = make();
    expect(offlinePending(s, T0 + 100 * 3_600_000)).toBe(offlinePending(s, T0 + 8 * 3_600_000));
  });
  it('스카우트: 에이스는 못 내보내고 코인이 있어야 영입', () => {
    const s = make();
    const offers = scoutOffers('2027-01-01', s.accountId, s.players, s.gear);
    const o = offers.find((x) => x.player.pos !== 'dealer')!;
    s.coin = 0;
    expect(hireScout(s, o.player, o.price)).toBe(false);
    s.coin = o.price;
    expect(hireScout(s, o.player, o.price)).toBe(true);
    const dealerOffer = { ...o.player, pos: 'dealer' as const, id: 'zz' };
    s.coin = 99999;
    expect(hireScout(s, dealerOffer, 10)).toBe(false);
  });
  it('꾸미기 구매', () => {
    const s = make();
    s.gem = 300;
    expect(buyCosmetic(s, 'uni_crimson').ok).toBe(true);
    expect(buyCosmetic(s, 'uni_crimson').ok).toBe(false);
    expect(buyCosmetic(s, 'uni_pass_aurora').ok).toBe(false);
  });
  it('이름 검사', () => {
    expect(validateName('번개늑대').ok).toBe(true);
    expect(validateName('ㅅ ㅂ').ok).toBe(false);
    expect(validateName('s1bal').ok).toBe(false);
    expect(validateName('a').ok).toBe(false);
    expect(validateName('admin').ok).toBe(false);
  });
});
