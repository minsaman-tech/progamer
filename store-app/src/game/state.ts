/* ==========================================================================
   게임 상태와 행동 — 시간(now)을 인자로 받아서 시험하기 쉽게 만들었어요.
   화면(ui)은 이 함수들만 불러요. 실제 서비스에서 경제를 서버로 옮길 때도
   이 파일의 규칙을 서버 함수로 옮기면 돼요.
   ========================================================================== */
import { COSMETICS, GEM_REFILL_ENERGY, GEM_RENAME_TEAM, GEM_SKIP_OFFLINE, catalog, cosmeticById, type Grant, type Product } from '../core/catalog';
import { ENERGY_MAX, ENERGY_REGEN_MIN, GEAR_IDS, OFFLINE_BASE_HOURS } from '../core/data';
import { PASS_REWARDS, PASS_XP_PER_LEVEL, XP, passLevel } from '../core/pass';
import { emptyGear, gearCost, playerPower, starterRoster, statCost } from '../core/player';
import { applyRating, newRating, seasonResetRating, tierOf, type RatingRec } from '../core/rating';
import { hashString } from '../core/rng';
import { kstDayKey, seasonIndex, weekKey } from '../core/time';
import type { Cosmetic, GearId, Mode, PlayerCard, PosId, StatId, Tactic, TeamSnapshot } from '../core/types';
import { validateName } from './names';

export const SAVE_VERSION = 1;

export interface MatchLog {
  at: number;
  mode: Mode;
  opp: string;
  oppBot: boolean;
  win: boolean;
  delta: number;
  detail: string;
}

export interface GameState {
  version: number;
  accountId: string;
  createdAt: number;
  teamName: string;
  players: PlayerCard[];
  aceId: string;
  gear: Record<GearId, number>;
  tactic: Tactic;
  coin: number;
  gem: number;
  energy: number;
  energyAt: number;
  lastOfflineAt: number;
  rating: { solo: RatingRec; team: RatingRec };
  seasonIdx: number;
  seasonRewards: Array<{ seasonIdx: number; gem: number; frame?: string; tier: string; claimed: boolean }>;
  climb: { weekKey: string; best: number; allTimeBest: number };
  pass: { seasonIdx: number; xp: number; premium: boolean; claimedFree: number[]; claimedPremium: number[] };
  day: { key: string; matches: number; wins: number; floors: number; upgrades: number; claimed: string[]; gemRefills: number; offlineSkips: number; adDoubles: number };
  owned: { cosmetics: string[]; flags: string[]; productsOnce: string[] };
  equipped: Cosmetic;
  processedTx: string[];
  history: MatchLog[];
  blocked: string[];
  settings: { bgm: boolean; sfx: boolean; haptic: boolean };
}

export const MISSIONS = [
  { id: 'm_play3', name: '랭크전·팀전 3판 하기', key: 'matches' as const, goal: 3 },
  { id: 'm_win2', name: '랭크전·팀전 2승', key: 'wins' as const, goal: 2 },
  { id: 'm_climb5', name: '무한 도전 5층 오르기', key: 'floors' as const, goal: 5 },
  { id: 'm_up3', name: '강화 3번 하기', key: 'upgrades' as const, goal: 3 },
];
export const MISSION_REWARD = { coin: 300, gem: 10 };

export const COIN = {
  soloWin: 120, soloLoss: 40, teamWin: 160, teamLoss: 50,
  offlinePerHourBase: 80, offlinePerPower: 0.5,
};

function freshDay(key: string): GameState['day'] {
  return { key, matches: 0, wins: 0, floors: 0, upgrades: 0, claimed: [], gemRefills: 0, offlineSkips: 0, adDoubles: 0 };
}

export function createGame(opts: { accountId: string; teamName: string; aceName: string; acePos: PosId; now: number }): GameState {
  const seed = hashString(opts.accountId + ':' + opts.now);
  const players = starterRoster(opts.acePos, opts.aceName.trim(), seed);
  const ace = players.find((p) => p.pos === opts.acePos) as PlayerCard;
  const sIdx = seasonIndex(opts.now);
  return {
    version: SAVE_VERSION,
    accountId: opts.accountId,
    createdAt: opts.now,
    teamName: opts.teamName.trim(),
    players,
    aceId: ace.id,
    gear: emptyGear(),
    tactic: 'attack',
    coin: 600,
    gem: 50,
    energy: ENERGY_MAX,
    energyAt: opts.now,
    lastOfflineAt: opts.now,
    rating: { solo: newRating(), team: newRating() },
    seasonIdx: sIdx,
    seasonRewards: [],
    climb: { weekKey: weekKey(opts.now), best: 0, allTimeBest: 0 },
    pass: { seasonIdx: sIdx, xp: 0, premium: false, claimedFree: [], claimedPremium: [] },
    day: freshDay(kstDayKey(opts.now)),
    owned: { cosmetics: ['uni_default', 'frame_none'], flags: [], productsOnce: [] },
    equipped: { uniform: 'uni_default', frame: 'frame_none' },
    processedTx: [],
    history: [],
    blocked: [],
    settings: { bgm: true, sfx: true, haptic: true },
  };
}

/* ---------- 저장 데이터 이전·검사 ---------- */
export function migrate(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<GameState>;
  if (s.version !== SAVE_VERSION || !Array.isArray(s.players) || s.players.length !== 5 || !s.accountId) return null;
  return s as GameState;
}

/* ---------- 시간에 따라 바뀌는 것: 경기권·하루·주·시즌 ---------- */
export function syncEnergy(s: GameState, now: number): void {
  if (s.energy >= ENERGY_MAX) { s.energyAt = now; return; }
  if (now < s.energyAt) { s.energyAt = now; return; } // 시계를 되돌린 경우
  const step = ENERGY_REGEN_MIN * 60_000;
  const gained = Math.floor((now - s.energyAt) / step);
  if (gained > 0) {
    s.energy = Math.min(ENERGY_MAX, s.energy + gained);
    s.energyAt = s.energy >= ENERGY_MAX ? now : s.energyAt + gained * step;
  }
}
export function nextEnergyIn(s: GameState, now: number): number {
  if (s.energy >= ENERGY_MAX) return 0;
  return Math.max(0, s.energyAt + ENERGY_REGEN_MIN * 60_000 - now);
}

export interface RolloverNotice { seasonEnded?: { seasonIdx: number; tier: string; gem: number }; newWeek?: boolean; newDay?: boolean }

export function tick(s: GameState, now: number): RolloverNotice {
  const notice: RolloverNotice = {};
  syncEnergy(s, now);
  const dk = kstDayKey(now);
  if (s.day.key !== dk) { s.day = freshDay(dk); notice.newDay = true; }
  const wk = weekKey(now);
  if (s.climb.weekKey !== wk) { s.climb.weekKey = wk; s.climb.best = 0; notice.newWeek = true; }
  const sIdx = seasonIndex(now);
  if (sIdx > s.seasonIdx) {
    // 지난 시즌 최고 티어로 보상 (1:1과 팀전 중 높은 쪽)
    const peak = Math.max(s.rating.solo.peak, s.rating.team.peak);
    const tier = tierOf(peak);
    s.seasonRewards.push({ seasonIdx: s.seasonIdx, gem: tier.seasonGems, frame: tier.frame, tier: tier.name, claimed: false });
    notice.seasonEnded = { seasonIdx: s.seasonIdx, tier: tier.name, gem: tier.seasonGems };
    for (const k of ['solo', 'team'] as const) {
      const r = seasonResetRating(s.rating[k].r);
      s.rating[k] = { r, games: 0, wins: 0, peak: r };
    }
    s.seasonIdx = sIdx;
    s.pass = { seasonIdx: sIdx, xp: 0, premium: false, claimedFree: [], claimedPremium: [] };
  }
  return notice;
}

export function claimSeasonReward(s: GameState, seasonIdx: number): boolean {
  const r = s.seasonRewards.find((x) => x.seasonIdx === seasonIdx && !x.claimed);
  if (!r) return false;
  r.claimed = true;
  s.gem += r.gem;
  if (r.frame && !s.owned.cosmetics.includes(r.frame)) s.owned.cosmetics.push(r.frame);
  return true;
}

/* ---------- 내 팀 사진(서버에 올리는 것) ---------- */
export function snapshotOf(s: GameState, now: number): TeamSnapshot {
  return {
    ownerId: s.accountId,
    teamName: s.teamName,
    aceId: s.aceId,
    players: s.players.map((p) => ({ ...p, stats: { ...p.stats } })),
    gear: { ...s.gear },
    tactic: s.tactic,
    cosmetic: { ...s.equipped },
    rating: { solo: s.rating.solo.r, team: s.rating.team.r },
    updatedAt: now,
  };
}

export function ace(s: GameState): PlayerCard {
  return s.players.find((p) => p.id === s.aceId) ?? (s.players[0] as PlayerCard);
}

/* ---------- 경기 ---------- */
export function canPlay(s: GameState, now: number): boolean {
  syncEnergy(s, now);
  return s.energy > 0;
}
export function spendEnergy(s: GameState, now: number): boolean {
  syncEnergy(s, now);
  if (s.energy <= 0) return false;
  if (s.energy === ENERGY_MAX) s.energyAt = now;
  s.energy -= 1;
  return true;
}

function addXp(s: GameState, xp: number): void { s.pass.xp += xp; }

export function applyRankedResult(s: GameState, mode: 'solo' | 'team', oppName: string, oppRating: number, oppBot: boolean, win: boolean, detail: string, now: number): { delta: number; coin: number; xp: number } {
  const { rec, delta } = applyRating(s.rating[mode], oppRating, win);
  s.rating[mode] = rec;
  const coin = mode === 'solo' ? (win ? COIN.soloWin : COIN.soloLoss) : (win ? COIN.teamWin : COIN.teamLoss);
  const xp = mode === 'solo' ? (win ? XP.soloWin : XP.soloLoss) : (win ? XP.teamWin : XP.teamLoss);
  s.coin += coin;
  addXp(s, xp);
  s.day.matches += 1;
  if (win) s.day.wins += 1;
  s.history.unshift({ at: now, mode, opp: oppName, oppBot, win, delta, detail });
  s.history = s.history.slice(0, 30);
  return { delta, coin, xp };
}

export function applyClimbRun(s: GameState, startFloor: number, cleared: number, coins: number, now: number): { xp: number; newBest: boolean } {
  const top = cleared > 0 ? startFloor + cleared - 1 : 0;
  const newBest = top > s.climb.best;
  if (newBest) s.climb.best = top;
  s.climb.allTimeBest = Math.max(s.climb.allTimeBest, top);
  s.coin += coins;
  s.day.floors += cleared;
  const xp = Math.min(XP.climbRunCap, cleared * XP.climbFloor);
  addXp(s, xp);
  s.history.unshift({ at: now, mode: 'climb', opp: `${startFloor}층부터`, oppBot: true, win: cleared > 0, delta: cleared, detail: `${cleared}층 돌파 · 최고 ${top}층` });
  s.history = s.history.slice(0, 30);
  return { xp, newBest };
}

/* ---------- 성장 ---------- */
export function upgradeStat(s: GameState, playerId: string, stat: StatId): boolean {
  const p = s.players.find((x) => x.id === playerId);
  if (!p) return false;
  const cost = statCost(p.stats[stat]);
  if (s.coin < cost) return false;
  s.coin -= cost;
  p.stats[stat] += 2;
  s.day.upgrades += 1;
  return true;
}
export function upgradeGear(s: GameState, g: GearId): boolean {
  const cost = gearCost(s.gear[g]);
  if (cost == null || s.coin < cost) return false;
  s.coin -= cost;
  s.gear[g] += 1;
  s.day.upgrades += 1;
  return true;
}
export function hireScout(s: GameState, player: PlayerCard, price: number): boolean {
  if (s.coin < price) return false;
  const idx = s.players.findIndex((p) => p.pos === player.pos);
  if (idx < 0) return false;
  const old = s.players[idx] as PlayerCard;
  if (old.id === s.aceId) return false; // 에이스는 내보내지 않아요
  if (s.players.some((p) => p.id === player.id)) return false;
  s.coin -= price;
  s.players[idx] = { ...player, stats: { ...player.stats } };
  return true;
}
export function setTactic(s: GameState, t: Tactic): void { s.tactic = t; }
export function renameTeam(s: GameState, name: string): { ok: boolean; reason?: string } {
  const v = validateName(name, 2, 12);
  if (!v.ok) return v;
  if (s.gem < GEM_RENAME_TEAM) return { ok: false, reason: '젬이 부족해요' };
  s.gem -= GEM_RENAME_TEAM;
  s.teamName = name.trim();
  return { ok: true };
}

/* ---------- 연습 수익(오프라인 보상) ---------- */
export function offlineCapHours(s: GameState): number {
  const hp = ace(s).stats.hp;
  return Math.min(OFFLINE_BASE_HOURS + 4, OFFLINE_BASE_HOURS + Math.min(4, Math.floor(Math.max(0, hp - 12) / 12)));
}
export function offlineRate(s: GameState): number {
  const avg = s.players.reduce((t, p) => t + playerPower(p, s.gear), 0) / 5;
  return Math.round(COIN.offlinePerHourBase + avg * COIN.offlinePerPower);
}
export function offlinePending(s: GameState, now: number): number {
  const hours = Math.min(offlineCapHours(s), Math.max(0, now - s.lastOfflineAt) / 3600_000);
  return Math.floor(hours * offlineRate(s));
}
export function claimOffline(s: GameState, now: number, doubled: boolean): number {
  const amt = offlinePending(s, now) * (doubled ? 2 : 1);
  s.coin += amt;
  s.lastOfflineAt = now;
  if (doubled) s.day.adDoubles += 1;
  return amt;
}
export const AD_DOUBLE_PER_DAY = 3;

/* ---------- 젬 편의 기능 ---------- */
export function gemRefillEnergy(s: GameState, now: number): { ok: boolean; reason?: string } {
  if (s.day.gemRefills >= GEM_REFILL_ENERGY.perDay) return { ok: false, reason: '오늘은 더 충전할 수 없어요' };
  if (s.gem < GEM_REFILL_ENERGY.price) return { ok: false, reason: '젬이 부족해요' };
  s.gem -= GEM_REFILL_ENERGY.price;
  s.energy = ENERGY_MAX;
  s.energyAt = now;
  s.day.gemRefills += 1;
  return { ok: true };
}
export function gemSkipOffline(s: GameState): { ok: boolean; coin?: number; reason?: string } {
  if (s.day.offlineSkips >= GEM_SKIP_OFFLINE.perDay) return { ok: false, reason: '오늘은 더 받을 수 없어요' };
  if (s.gem < GEM_SKIP_OFFLINE.price) return { ok: false, reason: '젬이 부족해요' };
  s.gem -= GEM_SKIP_OFFLINE.price;
  const coin = GEM_SKIP_OFFLINE.hours * offlineRate(s);
  s.coin += coin;
  s.day.offlineSkips += 1;
  return { ok: true, coin };
}
export function buyCosmetic(s: GameState, id: string): { ok: boolean; reason?: string } {
  const c = cosmeticById(id);
  if (!c || c.gemPrice == null) return { ok: false, reason: '살 수 없는 아이템이에요' };
  if (s.owned.cosmetics.includes(id)) return { ok: false, reason: '이미 가지고 있어요' };
  if (s.gem < c.gemPrice) return { ok: false, reason: '젬이 부족해요' };
  s.gem -= c.gemPrice;
  s.owned.cosmetics.push(id);
  return { ok: true };
}
export function equipCosmetic(s: GameState, id: string): boolean {
  const c = cosmeticById(id);
  if (!c || !s.owned.cosmetics.includes(id)) return false;
  if (c.kind === 'uniform') s.equipped.uniform = id;
  else s.equipped.frame = id;
  return true;
}
export { COSMETICS };

/* ---------- 미션 ---------- */
export function missionProgress(s: GameState) {
  return MISSIONS.map((m) => {
    const v = s.day[m.key];
    return { ...m, value: Math.min(m.goal, v), done: v >= m.goal, claimed: s.day.claimed.includes(m.id) };
  });
}
export function claimMission(s: GameState, id: string): boolean {
  const m = missionProgress(s).find((x) => x.id === id);
  if (!m || !m.done || m.claimed) return false;
  s.day.claimed.push(id);
  s.coin += MISSION_REWARD.coin;
  s.gem += MISSION_REWARD.gem;
  addXp(s, XP.mission);
  return true;
}

/* ---------- 시즌 패스 ---------- */
export function applyGrant(s: GameState, g: Grant): void {
  if (g.gem) s.gem += g.gem;
  if (g.coin) s.coin += g.coin;
  for (const c of g.cosmetics ?? []) if (!s.owned.cosmetics.includes(c)) s.owned.cosmetics.push(c);
  for (const f of g.flags ?? []) {
    if (f === 'season_pass') s.pass.premium = true;
    else if (!s.owned.flags.includes(f)) s.owned.flags.push(f);
  }
}
export function claimPass(s: GameState, level: number, track: 'free' | 'premium'): boolean {
  if (level < 1 || level > passLevel(s.pass.xp)) return false;
  const r = PASS_REWARDS[level - 1];
  if (!r) return false;
  if (track === 'free') {
    if (s.pass.claimedFree.includes(level)) return false;
    s.pass.claimedFree.push(level);
    applyGrant(s, r.free);
  } else {
    if (!s.pass.premium || s.pass.claimedPremium.includes(level)) return false;
    s.pass.claimedPremium.push(level);
    applyGrant(s, r.premium);
  }
  return true;
}
export function passProgress(s: GameState) {
  const level = passLevel(s.pass.xp);
  return { level, xpInLevel: s.pass.xp % PASS_XP_PER_LEVEL, per: PASS_XP_PER_LEVEL };
}

/* ---------- 결제 반영 (같은 거래는 한 번만) ---------- */
export function hasFlag(s: GameState, f: string): boolean { return s.owned.flags.includes(f); }

export function canBuy(s: GameState, p: Product): boolean {
  if (!p.once) return true;
  if (p.grant.flags?.includes('season_pass')) return !s.pass.premium;
  return !s.owned.productsOnce.includes(p.id);
}

export function grantPurchase(s: GameState, productId: string, transactionId: string): { ok: boolean; reason?: string } {
  if (s.processedTx.includes(transactionId)) return { ok: false, reason: 'already_processed' };
  const p = catalog(s.seasonIdx).find((x) => x.id === productId);
  if (!p) return { ok: false, reason: 'unknown_product' };
  if (p.once && s.owned.productsOnce.includes(p.id) && !p.grant.flags?.includes('season_pass')) {
    s.processedTx.push(transactionId);
    return { ok: false, reason: 'already_owned' };
  }
  applyGrant(s, p.grant);
  if (p.once && !s.owned.productsOnce.includes(p.id)) s.owned.productsOnce.push(p.id);
  s.processedTx.push(transactionId);
  s.processedTx = s.processedTx.slice(-200);
  return { ok: true };
}

/** 구매 복원: 비소모형만 다시 열어 줘요 (재화는 다시 주지 않아요) */
export function restoreOwnership(s: GameState, productId: string): boolean {
  const p = catalog(s.seasonIdx).find((x) => x.id === productId);
  if (!p || p.kind !== 'non_consumable') return false;
  let changed = false;
  for (const f of p.grant.flags ?? []) {
    if (f === 'season_pass') { if (!s.pass.premium) { s.pass.premium = true; changed = true; } }
    else if (f !== 'starter' && !s.owned.flags.includes(f)) { s.owned.flags.push(f); changed = true; }
  }
  for (const c of p.grant.cosmetics ?? []) if (!s.owned.cosmetics.includes(c)) { s.owned.cosmetics.push(c); changed = true; }
  if (!s.owned.productsOnce.includes(p.id)) { s.owned.productsOnce.push(p.id); changed = true; }
  return changed;
}

/** 환불: 소모형은 준 젬만큼 회수(모자라면 0까지), 비소모형은 권한을 거둬요 */
export function revokePurchase(s: GameState, productId: string): void {
  const p = catalog(s.seasonIdx).find((x) => x.id === productId);
  if (!p) return;
  if (p.grant.gem) s.gem = Math.max(0, s.gem - p.grant.gem);
  if (p.grant.coin) s.coin = Math.max(0, s.coin - p.grant.coin);
  for (const f of p.grant.flags ?? []) {
    if (f === 'season_pass') s.pass.premium = false;
    else s.owned.flags = s.owned.flags.filter((x) => x !== f);
  }
  s.owned.productsOnce = s.owned.productsOnce.filter((x) => x !== p.id);
}

export function totalPowerOf(s: GameState): number {
  return s.players.reduce((t, p) => t + playerPower(p, s.gear), 0);
}
export { GEAR_IDS };
