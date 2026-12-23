/* ==========================================================================
   전투 계산 — 순수 함수예요. 화면·저장소·시간에 기대지 않아요.
   같은 (시드, 두 팀 정보)면 결과가 항상 같아서, 실제 서비스에서는
   서버(엣지 함수)가 이 파일을 그대로 써서 결과를 다시 계산해요.
   ========================================================================== */
import { POS_ORDER, tacticDef } from './data';
import { playerPower } from './player';
import { mixSeed, mulberry32, type Rng } from './rng';
import type { PlayerCard, PosId, Stats, Tactic, TeamSnapshot } from './types';

export interface Fighter {
  name: string;
  pos: PosId;
  stats: Stats;
  power: number;
  tactic: Tactic;
  /** 팀 시너지 등 바깥 보정: 주는 피해 배수, 받는 피해 배수 */
  atkMul?: number;
  defMul?: number;
}

export type Side = 'a' | 'b';
export interface BattleEvent {
  turn: number;
  actor: Side;
  kind: 'hit' | 'crit' | 'dodge' | 'ability' | 'blocked' | 'heal';
  dmg: number;
  heal: number;
  hpA: number;
  hpB: number;
  text: string;
}
export interface DuelResult {
  winner: Side;
  hpA: number;
  hpB: number;
  turns: number;
  events: BattleEvent[];
  firstStriker: Side;
}

const MAX_TURNS = 14;

const critChance = (f: Fighter) => (f.pos === 'dealer' ? 0.3 : 0.18) + Math.min(0.12, Math.max(0, f.stats.aim - 12) * 0.003);
const dodgeChance = (f: Fighter) => Math.min(0.15, Math.max(0, f.stats.reflex - 12) * 0.004);
const strategyMul = (f: Fighter) => 1 + Math.min(0.15, Math.max(0, f.stats.strategy - 12) * 0.005);
const mentalMul = (f: Fighter) => 1 + Math.min(0.2, Math.max(0, f.stats.mental - 12) * 0.006);

/** 전술 숫자 — 상성 하나가 약 60% 승률이 되게 맞췄어요 (test/core.test.ts) */
export const TACTIC_TUNING = { attackAtk: 1.06, attackTaken: 1.04, defenseAtk: 0.97, defenseTaken: 0.94, rushAtk: 1.03, rushReflex: 4, counter: 1.12 };

function tacticAtk(me: Fighter, opp: Fighter, turn: number): number {
  const T = TACTIC_TUNING;
  let m = 1;
  if (me.tactic === 'attack') m *= T.attackAtk;
  if (me.tactic === 'defense') m *= T.defenseAtk;
  if (me.tactic === 'rush' && turn <= 2) m *= T.rushAtk;
  if (tacticDef(me.tactic).beats === opp.tactic) m *= T.counter;
  return m;
}
function tacticTaken(me: Fighter): number {
  if (me.tactic === 'attack') return TACTIC_TUNING.attackTaken;
  if (me.tactic === 'defense') return TACTIC_TUNING.defenseTaken;
  return 1;
}

function decideFirst(a: Fighter, b: Fighter, rng: Rng): Side {
  // 속공형은 선공 판정에서 반응속도 +RUSH_REFLEX
  const ra = a.stats.reflex + (a.tactic === 'rush' ? TACTIC_TUNING.rushReflex : 0);
  const rb = b.stats.reflex + (b.tactic === 'rush' ? TACTIC_TUNING.rushReflex : 0);
  if (ra !== rb) return ra > rb ? 'a' : 'b';
  return rng() < 0.5 ? 'a' : 'b';
}

export function duel(a: Fighter, b: Fighter, seed: number): DuelResult {
  const rng = mulberry32(seed);
  const st = {
    a: { hp: 100, shield: 0, stunned: false, buff: false, used: false, f: a, other: b },
    b: { hp: 100, shield: 0, stunned: false, buff: false, used: false, f: b, other: a },
  };
  const events: BattleEvent[] = [];
  const first = decideFirst(a, b, rng);
  const second: Side = first === 'a' ? 'b' : 'a';
  const push = (turn: number, actor: Side, kind: BattleEvent['kind'], dmg: number, heal: number, text: string) =>
    events.push({ turn, actor, kind, dmg, heal, hpA: st.a.hp, hpB: st.b.hp, text });

  const act = (turn: number, side: Side) => {
    const me = st[side];
    const foeSide: Side = side === 'a' ? 'b' : 'a';
    const foe = st[foeSide];
    if (me.stunned) {
      me.stunned = false;
      push(turn, side, 'blocked', 0, 0, `${me.f.name}의 반격이 막혔어요`);
      return;
    }
    const ratio = me.f.power / Math.max(1, foe.f.power);
    // 어빌리티: 2턴째부터, 경기당 1번 자동 사용
    if (turn >= 2 && !me.used) {
      me.used = true;
      let dmg = 0, heal = 0, text = '';
      switch (me.f.pos) {
        case 'dealer': dmg = Math.round(15 + ratio * 9); text = '💥 풀버스트!'; break;
        case 'tanker': heal = Math.min(20, 100 - me.hp); me.shield = 2; text = '🔰 방벽 전개!'; break;
        case 'support': heal = Math.min(12, 100 - me.hp); me.buff = true; text = '✨ 버프 오버드라이브!'; break;
        case 'jungle': dmg = Math.round(11 + ratio * 6); foe.stunned = true; text = '🗡️ 기습 갱킹!'; break;
        case 'sniper': dmg = Math.round(17 + ratio * 8); if (foe.hp <= 35) dmg = Math.round(dmg * 1.5); text = '🎯 헤드샷!'; break;
      }
      me.hp = Math.min(100, me.hp + heal);
      foe.hp = Math.max(0, foe.hp - dmg);
      push(turn, side, 'ability', dmg, heal, text);
      if (foe.hp <= 0) return;
    }
    if (rng() < dodgeChance(foe.f)) {
      push(turn, side, 'dodge', 0, 0, `${foe.f.name} 회피!`);
      return;
    }
    let dmg = Math.max(4, Math.round(ratio * 12 * (0.92 + rng() * 0.16)));
    let mul = tacticAtk(me.f, foe.f, turn) * strategyMul(me.f) * (me.f.atkMul ?? 1);
    if (me.hp < foe.hp) mul *= mentalMul(me.f);
    if (me.f.pos === 'jungle' && turn === 1) mul *= 1.7;
    if (me.f.pos === 'sniper' && foe.hp <= 35) mul *= 1.5;
    if (me.buff) mul *= 1.4;
    let taken = tacticTaken(foe.f) * (foe.f.defMul ?? 1);
    if (foe.f.pos === 'tanker') taken *= 0.75;
    if (foe.shield > 0) { taken *= 0.5; foe.shield--; }
    const crit = rng() < critChance(me.f);
    if (crit) mul *= me.f.pos === 'sniper' ? 2.2 : 1.7;
    dmg = Math.max(1, Math.round(dmg * mul * taken));
    foe.hp = Math.max(0, foe.hp - dmg);
    push(turn, side, crit ? 'crit' : 'hit', dmg, 0, crit ? '크리티컬!' : '');
  };

  let turn = 0;
  while (turn < MAX_TURNS && st.a.hp > 0 && st.b.hp > 0) {
    turn++;
    act(turn, first);
    if (st[second].hp > 0 && st[first].hp > 0) act(turn, second);
    for (const s of ['a', 'b'] as Side[]) {
      const me = st[s];
      if (me.f.pos === 'support' && me.hp > 0 && me.hp < 100 && st.a.hp > 0 && st.b.hp > 0) {
        const h = Math.min(2, 100 - me.hp);
        me.hp += h;
        push(turn, s, 'heal', 0, h, '💚 응원 버프');
      }
    }
  }
  let winner: Side;
  if (st.b.hp <= 0 && st.a.hp > 0) winner = 'a';
  else if (st.a.hp <= 0 && st.b.hp > 0) winner = 'b';
  else if (st.a.hp !== st.b.hp) winner = st.a.hp > st.b.hp ? 'a' : 'b';
  else winner = a.power >= b.power ? 'a' : 'b';
  return { winner, hpA: st.a.hp, hpB: st.b.hp, turns: turn, events, firstStriker: first };
}

export function fighterOf(p: PlayerCard, team: Pick<TeamSnapshot, 'gear' | 'tactic'>, extra?: Partial<Fighter>): Fighter {
  return { name: p.name, pos: p.pos, stats: p.stats, power: playerPower(p, team.gear), tactic: team.tactic, ...extra };
}

export function aceOf(team: Pick<TeamSnapshot, 'players' | 'aceId'>): PlayerCard {
  return team.players.find((p) => p.id === team.aceId) ?? (team.players[0] as PlayerCard);
}

/** 1:1 랭크전: 양쪽 에이스끼리 */
export function soloMatch(a: TeamSnapshot, b: TeamSnapshot, seed: number): DuelResult {
  return duel(fighterOf(aceOf(a), a), fighterOf(aceOf(b), b), seed);
}

/** 팀 시너지: 서포터 전략 → 팀 공격, 탱커 체력 → 팀 방어 (각 최대 10%) */
export function teamSynergy(team: Pick<TeamSnapshot, 'players'>): { atkMul: number; defMul: number } {
  const sup = team.players.find((p) => p.pos === 'support');
  const tank = team.players.find((p) => p.pos === 'tanker');
  const atk = 1 + Math.min(0.1, Math.max(0, (sup?.stats.strategy ?? 12) - 12) * 0.004);
  const def = 1 - Math.min(0.1, Math.max(0, (tank?.stats.hp ?? 12) - 12) * 0.004);
  return { atkMul: atk, defMul: def };
}

export interface TeamResult {
  winner: Side;
  lanes: Array<{ pos: PosId; a: string; b: string; result: DuelResult }>;
  winsA: number;
  winsB: number;
}

/** 5:5 팀전: 같은 포지션끼리 5판, 3판 이상 이기면 승리 */
export function teamMatch(a: TeamSnapshot, b: TeamSnapshot, seed: number): TeamResult {
  const sa = teamSynergy(a), sb = teamSynergy(b);
  const lanes = POS_ORDER.map((pos, i) => {
    const pa = a.players.find((p) => p.pos === pos) ?? (a.players[i] as PlayerCard);
    const pb = b.players.find((p) => p.pos === pos) ?? (b.players[i] as PlayerCard);
    const result = duel(fighterOf(pa, a, sa), fighterOf(pb, b, sb), mixSeed(seed, i));
    return { pos, a: pa.name, b: pb.name, result };
  });
  const winsA = lanes.filter((l) => l.result.winner === 'a').length;
  return { winner: winsA >= 3 ? 'a' : 'b', lanes, winsA, winsB: 5 - winsA };
}

/** 예상 승률 (같은 공식으로 32판 미리 돌려 봄) */
export function estimateWin(a: Fighter, b: Fighter, seedBase: number, sims = 32): number {
  let w = 0;
  for (let i = 0; i < sims; i++) if (duel(a, b, mixSeed(seedBase, i)).winner === 'a') w++;
  return Math.round((w / sims) * 100);
}
