/* ==========================================================================
   MockBackend — 계정 없이 돌아가는 '기기 안 가짜 서버'.
   상대는 모두 AI 연습 상대(isBot)이고, 화면에도 그렇게 표시해요.
   실제 서버와 같은 순서로 동작해요: 상대 찾기 → 시드 발급 → 결과를 서버 쪽에서 다시 계산.
   ========================================================================== */
import { soloMatch, teamMatch } from '../core/battle';
import { POS_ORDER, TACTICS, TEAM_A, TEAM_B } from '../core/data';
import { emptyGear, gearBonus, randomName, spreadStats, teamPower } from '../core/player';
import { mixSeed, mulberry32, pick, randInt, type Rng } from '../core/rng';
import { seasonIndex, weekKey } from '../core/time';
import type { Gear, Mode, PlayerCard, TeamSnapshot } from '../core/types';
import type { Account, Backend, LeaderEntry, Leaderboard, MatchReport, MatchTicket } from './backend';
import type { KV } from './storage';

const ACC_KEY = 'pg-mock-account';
const SNAP_KEY = 'pg-mock-snapshot';
const CLIMB_KEY = 'pg-mock-climb';
const REPORT_KEY = 'pg-mock-reports';

function botGear(rng: Rng, level: number): Gear {
  const g = emptyGear();
  for (const k of Object.keys(g) as Array<keyof Gear>) g[k] = Math.max(0, Math.min(7, level + randInt(rng, -1, 1)));
  return g;
}

/** 레이팅과 기준 전투력으로 AI 팀을 만들어요 */
export function makeBotTeam(seed: number, rating: number, refTeamPower: number, refRating: number): TeamSnapshot {
  const rng = mulberry32(seed);
  const skill = 1 + (rating - refRating) / 800;
  const target = Math.max(250, refTeamPower * skill * (0.9 + rng() * 0.2));
  const gearLevel = Math.max(0, Math.min(6, Math.floor((target / 5 - 70) / 25)));
  const gear = botGear(rng, gearLevel);
  const perPlayerGear = gearBonus(gear);
  const players: PlayerCard[] = POS_ORDER.map((pos, i) => ({
    id: `bot-${seed.toString(36)}-${i}`,
    name: randomName(rng),
    pos,
    stats: spreadStats(pos, Math.max(30, target / 5 - perPlayerGear), rng),
    portrait: 9 + randInt(rng, 0, 7),
  }));
  const ace = pick(rng, players);
  return {
    ownerId: `bot-${seed.toString(36)}`,
    teamName: `${pick(rng, TEAM_A)} ${pick(rng, TEAM_B)}`,
    aceId: ace.id,
    players,
    gear,
    tactic: pick(rng, TACTICS).id,
    cosmetic: { uniform: 'uni_default', frame: 'frame_none' },
    rating: { solo: Math.round(rating), team: Math.round(rating) },
    isBot: true,
    updatedAt: 0,
  };
}

/** 리더보드용 AI 300팀 — 시즌마다 다르게 */
function botLadder(seasonIdx: number, board: Mode): Array<{ ownerId: string; teamName: string; score: number }> {
  const rng = mulberry32(mixSeed('ladder', seasonIdx, board));
  const out: Array<{ ownerId: string; teamName: string; score: number }> = [];
  for (let i = 0; i < 300; i++) {
    // 정규분포 비슷하게 (평균 1150, 표준편차 ~170)
    const z = (rng() + rng() + rng() + rng() - 2) * 1.7;
    const score = board === 'climb' ? Math.max(1, Math.round(18 + z * 9)) : Math.round(1150 + z * 170);
    out.push({ ownerId: `bot-l${i}`, teamName: `${pick(rng, TEAM_A)} ${pick(rng, TEAM_B)} ${randomName(rng).slice(0, 2)}`, score });
  }
  return out;
}

export class MockBackend implements Backend {
  readonly name = 'mock';
  readonly isDemo = true;
  private tickets = new Map<string, MatchTicket>();
  private counter = 0;
  constructor(private kv: KV, private clock: () => number = () => Date.now()) {}

  now(): number { return this.clock(); }

  async signIn(): Promise<Account> {
    const raw = await this.kv.get(ACC_KEY);
    if (raw) { try { return JSON.parse(raw) as Account; } catch { /* 새로 만듦 */ } }
    const id = 'guest-' + mixSeed(this.now(), Math.floor(Math.random() * 1e9)).toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    const acc: Account = { id, kind: 'guest', createdAt: this.now() };
    await this.kv.set(ACC_KEY, JSON.stringify(acc));
    return acc;
  }

  async uploadSnapshot(s: TeamSnapshot): Promise<void> {
    await this.kv.set(SNAP_KEY, JSON.stringify(s));
  }

  async findMatch(mode: 'solo' | 'team', me: TeamSnapshot, recent: string[]): Promise<MatchTicket> {
    const my = mode === 'solo' ? me.rating.solo : me.rating.team;
    const t = this.now();
    let opp: TeamSnapshot | null = null;
    // 실제 서버처럼 ±50 → ±100 → ±200 → ±300 범위를 넓혀 가며 찾는 흉내
    for (const w of [50, 100, 200, 300]) {
      for (let tries = 0; tries < 6 && !opp; tries++) {
        const seed = mixSeed('match', me.ownerId, t, this.counter++, w);
        const rng = mulberry32(seed);
        const r = my + Math.round((rng() * 2 - 1) * w);
        const cand = makeBotTeam(seed, r, teamPower(me), my);
        if (!recent.includes(cand.ownerId)) opp = cand;
      }
      if (opp) break;
    }
    const opponent = opp as TeamSnapshot;
    const ticket: MatchTicket = { matchId: `m-${t.toString(36)}-${this.counter}`, mode, seed: mixSeed('seed', t, this.counter), opponent };
    this.tickets.set(ticket.matchId, ticket);
    return ticket;
  }

  async submitMatch(ticket: MatchTicket, me: TeamSnapshot): Promise<MatchReport> {
    const kept = this.tickets.get(ticket.matchId);
    if (!kept) throw new Error('unknown_match');
    this.tickets.delete(ticket.matchId);
    // '서버'가 보관해 둔 상대 사진과 시드로 직접 다시 계산
    const oppRating = kept.mode === 'solo' ? kept.opponent.rating.solo : kept.opponent.rating.team;
    if (kept.mode === 'solo') {
      const solo = soloMatch(me, kept.opponent, kept.seed);
      return { matchId: kept.matchId, mode: 'solo', win: solo.winner === 'a', verified: true, oppRating, solo };
    }
    const team = teamMatch(me, kept.opponent, kept.seed);
    return { matchId: kept.matchId, mode: 'team', win: team.winner === 'a', verified: true, oppRating, team };
  }

  async submitClimb(wk: string, bestFloor: number): Promise<void> {
    await this.kv.set(CLIMB_KEY, JSON.stringify({ weekKey: wk, best: bestFloor }));
  }

  async leaderboard(board: Mode, me: TeamSnapshot, myScore: number): Promise<Leaderboard> {
    const sIdx = seasonIndex(this.now());
    const rows = botLadder(board === 'climb' ? mixSeed(weekKey(this.now())) : sIdx, board).map((r) => ({ ...r, isBot: true, isMe: false }));
    rows.push({ ownerId: me.ownerId, teamName: me.teamName, score: myScore, isBot: false, isMe: true });
    rows.sort((a, b) => b.score - a.score || (a.isMe ? -1 : 1));
    const entries: LeaderEntry[] = rows.map((r, i) => ({ rank: i + 1, ...r }));
    return {
      board,
      seasonKey: board === 'climb' ? weekKey(this.now()) : `s${sIdx + 1}`,
      entries: entries.slice(0, 50),
      me: entries.find((e) => e.isMe) ?? null,
      totalPlayers: entries.length,
    };
  }

  async report(ownerId: string, reason: string): Promise<void> {
    const raw = await this.kv.get(REPORT_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.push({ ownerId, reason, at: this.now() });
    await this.kv.set(REPORT_KEY, JSON.stringify(list.slice(-50)));
  }

  async deleteAccount(): Promise<void> {
    for (const k of [ACC_KEY, SNAP_KEY, CLIMB_KEY, REPORT_KEY]) await this.kv.remove(k);
    this.tickets.clear();
  }
}
