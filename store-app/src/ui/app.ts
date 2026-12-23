/* ==========================================================================
   화면 — 상태(game/state.ts)와 서비스(services/)를 이어 주는 층.
   버튼은 모두 data-act 속성으로 처리해요 (클릭 한 곳에서 분기).
   ========================================================================== */
import { aceOf, duel, fighterOf, type BattleEvent, type DuelResult, type TeamResult } from '../core/battle';
import { COSMETICS, GEM_REFILL_ENERGY, GEM_RENAME_TEAM, GEM_SKIP_OFFLINE, catalog, cosmeticById, type Product } from '../core/catalog';
import { checkpointFloor, floorOpponent, floorReward, isBossFloor } from '../core/climb';
import { COUNTER_TEXT, ENERGY_MAX, GEAR, GRADE_COLORS, GRADE_NAMES, POSITIONS, STATS, TACTICS, portraitSrc, posDef, tacticDef } from '../core/data';
import { PASS_LEVELS, PASS_REWARDS } from '../core/pass';
import { gearCost, playerPower, scoutOffers, statCost } from '../core/player';
import { nextTier, tierOf } from '../core/rating';
import { mixSeed } from '../core/rng';
import { formatLeft, kstDayKey, seasonEnd, seasonLabel, weekStart } from '../core/time';
import type { GearId, Mode, PlayerCard, PosId, StatId, Tactic, TeamSnapshot } from '../core/types';
import * as G from '../game/state';
import { validateName } from '../game/names';
import type { Account, Leaderboard } from '../services/backend';
import { createServices, type Services } from '../services/index';
import { deviceKV } from '../services/storage';
import type { StoreProduct } from '../services/store';
import { audio } from './audio';

const SAVE_KEY = 'pg-league-save-v1';
type Tab = 'home' | 'team' | 'rank' | 'shop' | 'pass';

let svc: Services;
let acc: Account;
let S: G.GameState | null = null;
let products: StoreProduct[] = [];
const ui = {
  tab: 'home' as Tab,
  board: 'solo' as Mode,
  lb: null as Leaderboard | null,
  busy: false,
  openPlayer: '' as string,
  battle: null as null | { html: () => string },
  draft: { team: '', ace: '', pos: 'dealer' as PosId, err: '' },
};
const recentOpps: string[] = [];

const $app = () => document.getElementById('app') as HTMLElement;
const $ov = () => document.getElementById('overlay') as HTMLElement;
const now = () => svc.backend.now();
const fmt = (n: number) => Math.round(n).toLocaleString('ko-KR');
function esc(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function haptic(): void {
  if (S?.settings.haptic === false) return;
  try { (navigator as any).vibrate?.(12); } catch { /* 무시 */ }
}
let toastTimer = 0;
function toast(msg: string): void {
  document.querySelector('.toast')?.remove();
  const d = document.createElement('div');
  d.className = 'toast';
  d.textContent = msg;
  document.body.appendChild(d);
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => d.remove(), 2200);
}

/* ---------- 저장 ---------- */
let saveTimer = 0;
function save(immediate = false): void {
  if (!S) return;
  const run = () => { void deviceKV.set(SAVE_KEY, JSON.stringify(S)); };
  clearTimeout(saveTimer);
  if (immediate) run(); else saveTimer = window.setTimeout(run, 250);
}
function snap(): TeamSnapshot { return G.snapshotOf(S as G.GameState, now()); }

/* ---------- 공통 그림 ---------- */
function uniformHue(): string {
  const c = cosmeticById(S?.equipped.uniform ?? 'uni_default');
  return c ? c.value : '0';
}
function frameColor(id?: string): string {
  return cosmeticById(id ?? S?.equipped.frame ?? 'frame_none')?.value ?? 'transparent';
}
function portraitHTML(p: Pick<PlayerCard, 'portrait'>, cls = '', mine = false, frame?: string): string {
  const style = mine ? `filter:hue-rotate(${uniformHue()}deg)` : '';
  const fc = frame ?? (mine ? frameColor() : 'transparent');
  return `<div class="portrait ${cls}" style="border-color:${fc}"><img src="${portraitSrc(p.portrait)}" alt="" style="${style}"></div>`;
}
function tierHTML(r: number, label: string): string {
  const t = tierOf(r);
  return `<div class="tier"><img src="${t.emblem}" alt=""><div><div style="font-weight:900;color:${t.color}">${t.name}</div><div class="muted">${label} ${fmt(r)}점</div></div></div>`;
}
function topbar(): string {
  const s = S as G.GameState;
  G.syncEnergy(s, now());
  const left = G.nextEnergyIn(s, now());
  const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
  return `<div class="topbar">
    <span class="pill" id="energy-pill">⚡ ${s.energy}/${ENERGY_MAX}${s.energy < ENERGY_MAX ? ` <small>${mm}:${String(ss).padStart(2, '0')}</small>` : ''}</span>
    <span class="pill">🪙 ${fmt(s.coin)}</span>
    <span class="pill">💎 ${fmt(s.gem)}</span>
    <div class="grow"></div>
    ${svc.backend.isDemo ? '<span class="demo-badge">데모 서버</span>' : ''}
    <button class="icon-btn" data-act="settings" aria-label="설정">⚙️</button>
  </div>`;
}
function tabsHTML(): string {
  const s = S as G.GameState;
  const missionDot = G.missionProgress(s).some((m) => m.done && !m.claimed) || s.seasonRewards.some((r) => !r.claimed);
  const lv = G.passProgress(s).level;
  const passDot = PASS_REWARDS.some((r) => r.level <= lv && (!s.pass.claimedFree.includes(r.level) || (s.pass.premium && !s.pass.claimedPremium.includes(r.level))));
  const items: Array<[Tab, string, string, boolean]> = [
    ['home', '🏠', '홈', missionDot], ['team', '🧑‍🤝‍🧑', '선수단', false], ['rank', '🏆', '랭킹', false], ['shop', '🛒', '상점', false], ['pass', '🎫', '패스', passDot],
  ];
  return `<nav class="tabs"><div class="in">${items.map(([id, ic, nm, dot]) => `<button class="${ui.tab === id ? 'on' : ''}" data-act="tab" data-v="${id}"><span>${ic}</span>${nm}${dot ? '<i class="dot"></i>' : ''}</button>`).join('')}</div></nav>`;
}

/* ---------- 렌더 ---------- */
function render(): void {
  const app = $app();
  if (!S) { app.innerHTML = createHTML(); return; }
  if (ui.battle) { app.innerHTML = ui.battle.html(); return; }
  const body = ui.tab === 'home' ? homeHTML() : ui.tab === 'team' ? teamHTML() : ui.tab === 'rank' ? rankHTML() : ui.tab === 'shop' ? shopHTML() : passHTML();
  app.innerHTML = topbar() + body + tabsHTML();
}

function createHTML(): string {
  const d = ui.draft;
  return `<div style="padding-top:8px">
    <h2>프로게이머 키우기: 팀 리그</h2>
    <p class="muted">선수 5명으로 팀을 꾸리고, 다른 유저의 팀과 끝없이 겨뤄 랭킹을 올려요.</p>
    <div class="card">
      <h3>팀 이름</h3>
      <input class="field" id="f-team" maxlength="12" placeholder="예: 네온 울브즈" value="${esc(d.team)}">
      <h3 style="margin-top:12px">에이스 선수 이름</h3>
      <input class="field" id="f-ace" maxlength="10" placeholder="예: 번개늑대" value="${esc(d.ace)}">
      <h3 style="margin-top:12px">에이스 포지션</h3>
      <div class="chip-row">${POSITIONS.map((p) => `<button class="sm-btn ${d.pos === p.id ? 'on' : ''}" data-act="draftPos" data-v="${p.id}">${p.icon} ${p.name}</button>`).join('')}</div>
      <p class="muted" style="margin:8px 0 0">${esc(posDef(d.pos).passive.name)}: ${esc(posDef(d.pos).passive.desc)}</p>
      <div class="err">${esc(d.err)}</div>
      <button class="big-btn" data-act="create">팀 만들기</button>
    </div>
    <p class="muted">시작하면 <a href="#" data-act="legal" data-v="terms">이용약관</a>과 <a href="#" data-act="legal" data-v="privacy">개인정보처리방침</a>을 확인한 걸로 봐요. 게스트 계정으로 시작하고, 설정에서 언제든 계정을 지울 수 있어요.</p>
  </div>`;
}

function homeHTML(): string {
  const s = S as G.GameState;
  const a = G.ace(s);
  const t = now();
  const offline = G.offlinePending(s, t);
  const noAds = G.hasFlag(s, 'remove_ads');
  const adLeft = G.AD_DOUBLE_PER_DAY - s.day.adDoubles;
  const seasonLeft = formatLeft(seasonEnd(s.seasonIdx) - t);
  const rewards = s.seasonRewards.filter((r) => !r.claimed);
  const ms = G.missionProgress(s);
  return `
  ${rewards.map((r) => `<div class="card" style="border-color:var(--gold)"><div class="row between"><div><b>${esc(seasonLabel(r.seasonIdx))} 보상</b><div class="muted">최고 ${esc(r.tier)} · 💎 ${r.gem}${r.frame ? ' · 시즌 테두리' : ''}</div></div><button class="sm-btn buy" data-act="seasonReward" data-v="${r.seasonIdx}">받기</button></div></div>`).join('')}
  <div class="card">
    <div class="row">
      ${portraitHTML(a, 'lg', true)}
      <div style="min-width:0;flex:1">
        <div class="team-name">${esc(s.teamName)}</div>
        <div class="muted">에이스 ${esc(a.name)} · ${posDef(a.pos).icon} ${posDef(a.pos).name}</div>
        <div class="muted">팀 전투력 <b style="color:var(--txt)">${fmt(G.totalPowerOf(s))}</b> · ${esc(seasonLabel(s.seasonIdx))} ${seasonLeft} 남음</div>
      </div>
    </div>
    <div class="grid2" style="margin-top:12px">${tierHTML(s.rating.solo.r, '1:1')}${tierHTML(s.rating.team.r, '팀전')}</div>
  </div>
  <div class="card">
    <h3>경기 전술</h3>
    <div class="grid3">${TACTICS.map((x) => `<button class="sm-btn ${s.tactic === x.id ? 'on' : ''}" data-act="tactic" data-v="${x.id}">${x.icon} ${x.name}</button>`).join('')}</div>
    <p class="muted" style="margin:8px 0 0">${esc(tacticDef(s.tactic).desc)} · ${esc(tacticDef(tacticDef(s.tactic).beats).name)}에 강해요 (${COUNTER_TEXT}). 상대에게도 지금 고른 전술이 저장돼요.</p>
  </div>
  <button class="mode-card" data-act="play" data-v="solo"><span class="ic">⚔️</span><span><b>1:1 랭크전</b><br><span class="muted">내 에이스 vs 비슷한 점수의 상대 에이스</span></span><span class="cost">⚡1</span></button>
  <button class="mode-card" data-act="play" data-v="team"><span class="ic">👥</span><span><b>5:5 팀전</b><br><span class="muted">포지션별 5판, 3판 먼저 이기면 승리</span></span><span class="cost">⚡1</span></button>
  <button class="mode-card" data-act="climbMenu"><span class="ic">🗼</span><span><b>무한 도전</b><br><span class="muted">이번 주 최고 ${s.climb.best}층 · 질 때까지 계속</span></span><span class="cost">⚡1</span></button>
  ${s.energy <= 0 ? `<div class="card"><div class="row between"><span class="muted">경기권이 없어요. 15분마다 1장씩 돌아와요.</span><button class="sm-btn" data-act="gemRefill">💎${GEM_REFILL_ENERGY.price} 채우기</button></div></div>` : ''}
  <div class="card">
    <h3>연습 수익</h3>
    <div class="row between"><span class="muted">시간당 🪙${fmt(G.offlineRate(s))} · 최대 ${G.offlineCapHours(s)}시간</span><b>🪙 ${fmt(offline)}</b></div>
    <div class="grid2" style="margin-top:10px">
      <button class="sm-btn buy" data-act="offline" ${offline < 1 ? 'disabled' : ''}>받기</button>
      ${svc.ads.available() || noAds ? `<button class="sm-btn" data-act="offline2" ${offline < 1 || adLeft <= 0 ? 'disabled' : ''}>${noAds ? '2배 바로 받기' : '광고 보고 2배'} (${Math.max(0, adLeft)}/${G.AD_DOUBLE_PER_DAY})</button>` : ''}
    </div>
  </div>
  <div class="card">
    <h3>오늘의 미션</h3>
    ${ms.map((m) => `<div class="list-row"><div style="flex:1"><div style="font-weight:800;font-size:14px">${esc(m.name)}</div><div class="muted">${m.value}/${m.goal} · 🪙${G.MISSION_REWARD.coin} 💎${G.MISSION_REWARD.gem}</div></div>${m.claimed ? '<span class="muted">받음</span>' : `<button class="sm-btn ${m.done ? 'buy' : ''}" data-act="mission" data-v="${m.id}" ${m.done ? '' : 'disabled'}>받기</button>`}</div>`).join('')}
  </div>`;
}

function teamHTML(): string {
  const s = S as G.GameState;
  const offers = scoutOffers(kstDayKey(now()), s.accountId, s.players, s.gear);
  return `<h2>선수단</h2>
  <div class="card"><div class="row between"><span class="muted">팀 전투력</span><b>${fmt(G.totalPowerOf(s))}</b></div></div>
  ${s.players.map((p) => {
    const open = ui.openPlayer === p.id;
    return `<div class="card">
      <div class="row" data-act="openPlayer" data-v="${p.id}" style="cursor:pointer">
        ${portraitHTML(p, '', p.id === s.aceId)}
        <div style="flex:1;min-width:0"><div style="font-weight:900">${esc(p.name)} ${p.id === s.aceId ? '<span class="tag ace">에이스</span>' : ''}</div>
        <div class="muted">${posDef(p.pos).icon} ${posDef(p.pos).name} · 전투력 ${fmt(playerPower(p, s.gear))}</div></div>
        <span class="muted">${open ? '▲' : '▼'}</span>
      </div>
      ${open ? `<div style="margin-top:8px">${STATS.map((st) => {
        const c = statCost(p.stats[st.id]);
        return `<div class="stat-row"><span class="nm">${st.icon} ${st.name}</span><span class="v">${p.stats[st.id]}</span><span class="muted" style="flex:1;font-size:12px">${esc(st.desc)}</span><button class="sm-btn" data-act="upStat" data-p="${p.id}" data-s="${st.id}" ${s.coin < c ? 'disabled' : ''}>+2 🪙${fmt(c)}</button></div>`;
      }).join('')}<p class="muted" style="margin:6px 0 0">${esc(posDef(p.pos).passive.name)}: ${esc(posDef(p.pos).passive.desc)}<br>${esc(posDef(p.pos).ability.name)}: ${esc(posDef(p.pos).ability.desc)}</p></div>` : ''}
    </div>`;
  }).join('')}
  <div class="card"><h3>팀 장비 <span class="muted">(선수 5명 모두에게 적용)</span></h3>
    ${GEAR.map((g) => {
      const lv = s.gear[g.id];
      const c = gearCost(lv);
      return `<div class="stat-row"><span class="nm">${g.icon} ${g.name}</span><span style="flex:1;font-weight:800;color:${GRADE_COLORS[lv]}">${GRADE_NAMES[lv]}</span>${c == null ? '<span class="muted">최고 등급</span>' : `<button class="sm-btn" data-act="upGear" data-v="${g.id}" ${s.coin < c ? 'disabled' : ''}>승급 🪙${fmt(c)}</button>`}</div>`;
    }).join('')}
  </div>
  <div class="card"><h3>오늘의 스카우트</h3>
    <p class="muted" style="margin-top:0">매일 0시(한국 시간)에 바뀌어요. 영입하면 같은 포지션 선수와 바뀌어요(에이스 제외). 보이는 선수를 그대로 사는 방식이고 뽑기는 없어요.</p>
    ${offers.map((o) => {
      const cur = s.players.find((p) => p.pos === o.player.pos) as PlayerCard;
      const owned = s.players.some((p) => p.id === o.player.id);
      const blocked = cur.id === s.aceId;
      return `<div class="list-row">${portraitHTML(o.player, 'sm')}<div style="flex:1;min-width:0"><div style="font-weight:800">${esc(o.player.name)} · ${posDef(o.player.pos).name}</div>
        <div class="muted">전투력 ${fmt(playerPower(o.player, s.gear))} (지금 ${fmt(playerPower(cur, s.gear))})</div></div>
        ${owned ? '<span class="muted">영입함</span>' : blocked ? '<span class="muted">에이스 자리</span>' : `<button class="sm-btn buy" data-act="scout" data-v="${o.player.id}" ${s.coin < o.price ? 'disabled' : ''}>🪙${fmt(o.price)}</button>`}</div>`;
    }).join('')}
  </div>`;
}

function rankHTML(): string {
  const s = S as G.GameState;
  const b = ui.board;
  const lb = ui.lb && ui.lb.board === b ? ui.lb : null;
  if (!lb) void loadBoard(b);
  const myScore = b === 'climb' ? s.climb.best : s.rating[b].r;
  const nt = b === 'climb' ? null : nextTier(myScore);
  const rec = b === 'climb' ? null : s.rating[b];
  const left = b === 'climb' ? formatLeft(weekStart(now()) + 7 * 86_400_000 - now()) : formatLeft(seasonEnd(s.seasonIdx) - now());
  return `<h2>랭킹</h2>
  <div class="seg">${(['solo', 'team', 'climb'] as Mode[]).map((m) => `<button class="${b === m ? 'on' : ''}" data-act="board" data-v="${m}">${m === 'solo' ? '1:1' : m === 'team' ? '팀전' : '무한 도전'}</button>`).join('')}</div>
  <div class="card">
    ${b === 'climb' ? `<div class="row between"><div><b>이번 주 최고 ${s.climb.best}층</b><div class="muted">역대 최고 ${s.climb.allTimeBest}층 · 초기화까지 ${left}</div></div><span style="font-size:30px">🗼</span></div>`
      : `${tierHTML(myScore, b === 'solo' ? '1:1' : '팀전')}
      <div class="muted" style="margin-top:8px">${rec!.games}전 ${rec!.wins}승${rec!.games < 10 ? ` · 배치 경기 ${10 - rec!.games}판 남음` : ''} · 시즌 최고 ${fmt(rec!.peak)}점 · ${esc(seasonLabel(s.seasonIdx))} ${left} 남음</div>
      ${nt ? `<div class="bar" style="margin-top:8px"><i style="width:${tierProgress(myScore, nt.min)}%"></i></div><div class="muted" style="margin-top:4px">${nt.name}까지 ${nt.min - myScore}점</div>` : '<div class="muted" style="margin-top:6px">마스터 중 상위 100명은 챌린저가 돼요.</div>'}`}
  </div>
  <div class="card"><h3>순위 ${lb ? `<span class="muted">(${fmt(lb.totalPlayers)}팀 중 ${lb.me ? fmt(lb.me.rank) + '위' : '-'})</span>` : ''}</h3>
    ${svc.backend.isDemo ? '<div class="notice">데모 서버라 순위표의 다른 팀은 모두 AI예요. 실제 서버를 연결하면 진짜 유저가 보여요.</div>' : ''}
    ${lb ? lb.entries.map((e) => `<div class="list-row ${e.isMe ? 'me' : ''}"><span class="rank-no">${e.rank}</span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:${e.isMe ? 900 : 700}">${esc(e.teamName)} ${e.isBot ? '<span class="tag ai">AI</span>' : ''}</span><b>${b === 'climb' ? e.score + '층' : fmt(e.score)}</b></div>`).join('') + (lb.me && lb.me.rank > 50 ? `<div class="list-row me"><span class="rank-no">${lb.me.rank}</span><span style="flex:1;font-weight:900">${esc(lb.me.teamName)}</span><b>${b === 'climb' ? lb.me.score + '층' : fmt(lb.me.score)}</b></div>` : '') : '<p class="muted">불러오는 중…</p>'}
  </div>
  <div class="card"><h3>최근 경기</h3>${s.history.filter((h) => h.mode === b).slice(0, 10).map((h) => `<div class="list-row"><span class="${h.win ? 'win' : 'lose'}" style="width:30px">${h.mode === 'climb' ? '🗼' : h.win ? '승' : '패'}</span><span style="flex:1;min-width:0"><b style="font-size:13.5px">${esc(h.opp)}</b> ${h.oppBot && h.mode !== 'climb' ? '<span class="tag ai">AI</span>' : ''}<div class="muted">${esc(h.detail)}</div></span><b class="${h.delta >= 0 ? 'win' : 'lose'}">${h.mode === 'climb' ? '+' + h.delta + '층' : (h.delta >= 0 ? '+' : '') + h.delta}</b></div>`).join('') || '<p class="muted">아직 경기가 없어요.</p>'}</div>`;
}

/** 다음 티어까지 진행률 (브론즈는 900점부터 센다) */
function tierProgress(r: number, nextMin: number): number {
  const t = tierOf(r);
  const base = t.id === 'bronze' ? 900 : t.min;
  return Math.round(Math.min(100, Math.max(4, ((r - base) / Math.max(1, nextMin - base)) * 100)));
}

async function loadBoard(b: Mode): Promise<void> {
  const s = S as G.GameState;
  const score = b === 'climb' ? s.climb.best : s.rating[b].r;
  try {
    ui.lb = await svc.backend.leaderboard(b, snap(), score);
    if (ui.tab === 'rank' && ui.board === b) render();
  } catch { toast('순위를 불러오지 못했어요'); }
}

function shopHTML(): string {
  const s = S as G.GameState;
  const list = catalog(s.seasonIdx).map((p) => ({ ...p, priceLabel: products.find((x) => x.id === p.id)?.priceLabel ?? '₩' + fmt(p.priceKrw) }));
  return `<h2>상점</h2>
  ${svc.store.isTest ? '<div class="notice">테스트 결제예요. 실제로 돈이 나가지 않아요. 스토어 결제를 연결하면 앱스토어·플레이스토어 결제창이 떠요.</div>' : ''}
  <div class="notice" style="background:rgba(46,230,168,.08);border-color:rgba(46,230,168,.35);color:#c9ffe9">모든 상품은 표시된 그대로 받아요. 무작위 뽑기 상품은 없고, 능력치·장비를 직접 파는 상품도 없어요.</div>
  <div class="card"><h3>💎 젬·패키지</h3>
    ${list.map((p) => {
      const can = G.canBuy(s, p);
      return `<div class="list-row"><div style="flex:1;min-width:0"><div style="font-weight:900">${esc(p.title)} ${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ''}</div><div class="muted">${esc(p.desc)}</div></div>
      ${can ? `<button class="sm-btn buy" data-act="buy" data-v="${p.id}" ${ui.busy ? 'disabled' : ''}>${esc(p.priceLabel)}</button>` : '<span class="muted">구매함</span>'}</div>`;
    }).join('')}
    <button class="ghost-btn" style="margin-top:10px" data-act="restore">구매 복원</button>
  </div>
  <div class="card"><h3>꾸미기 <span class="muted">(경기 화면에서 상대에게도 보여요)</span></h3>
    ${COSMETICS.filter((c) => c.gemPrice != null || s.owned.cosmetics.includes(c.id)).map((c) => {
      const owned = s.owned.cosmetics.includes(c.id);
      const eq = s.equipped.uniform === c.id || s.equipped.frame === c.id;
      const sw = c.kind === 'uniform' ? `<img src="${portraitSrc(G.ace(s).portrait)}" style="width:34px;height:34px;border-radius:9px;object-fit:cover;filter:hue-rotate(${c.value}deg)">` : `<span style="width:30px;height:30px;border-radius:9px;border:3px solid ${c.value};display:inline-block"></span>`;
      return `<div class="list-row">${sw}<div style="flex:1"><b style="font-size:14px">${esc(c.name)}</b><div class="muted">${c.kind === 'uniform' ? '유니폼' : '프로필 테두리'}</div></div>
        ${owned ? (eq ? '<span class="tag">착용 중</span>' : `<button class="sm-btn" data-act="equip" data-v="${c.id}">착용</button>`) : `<button class="sm-btn buy" data-act="buyCos" data-v="${c.id}" ${s.gem < (c.gemPrice ?? 0) ? 'disabled' : ''}>💎${c.gemPrice}</button>`}</div>`;
    }).join('')}
  </div>
  <div class="card"><h3>편의 기능 <span class="muted">(하루 횟수 제한)</span></h3>
    <div class="list-row"><div style="flex:1"><b style="font-size:14px">경기권 가득 채우기</b><div class="muted">오늘 ${s.day.gemRefills}/${GEM_REFILL_ENERGY.perDay}번 사용</div></div><button class="sm-btn" data-act="gemRefill">💎${GEM_REFILL_ENERGY.price}</button></div>
    <div class="list-row"><div style="flex:1"><b style="font-size:14px">연습 수익 ${GEM_SKIP_OFFLINE.hours}시간 치 바로 받기</b><div class="muted">🪙${fmt(GEM_SKIP_OFFLINE.hours * G.offlineRate(s))} · 오늘 ${s.day.offlineSkips}/${GEM_SKIP_OFFLINE.perDay}번</div></div><button class="sm-btn" data-act="gemSkip">💎${GEM_SKIP_OFFLINE.price}</button></div>
    <div class="list-row"><div style="flex:1"><b style="font-size:14px">팀 이름 바꾸기</b><div class="muted">지금: ${esc(s.teamName)}</div></div><button class="sm-btn" data-act="rename">💎${GEM_RENAME_TEAM}</button></div>
  </div>`;
}

function grantText(g: { gem?: number; coin?: number; cosmetics?: string[] }): string {
  const parts: string[] = [];
  if (g.gem) parts.push(`💎${g.gem}`);
  if (g.coin) parts.push(`🪙${fmt(g.coin)}`);
  for (const c of g.cosmetics ?? []) parts.push('🎽' + (cosmeticById(c)?.name ?? c));
  return parts.join(' ');
}

function passHTML(): string {
  const s = S as G.GameState;
  const pp = G.passProgress(s);
  return `<h2>시즌 패스</h2>
  <div class="card"><div class="row between"><b>레벨 ${pp.level}/${PASS_LEVELS}</b><span class="muted">${esc(seasonLabel(s.seasonIdx))} · ${formatLeft(seasonEnd(s.seasonIdx) - now())} 남음</span></div>
    <div class="bar" style="margin-top:8px"><i style="width:${pp.level >= PASS_LEVELS ? 100 : (pp.xpInLevel / pp.per) * 100}%"></i></div>
    <p class="muted" style="margin-bottom:0">경기 15~30, 무한 도전 1층당 5(한 번에 최대 50), 미션 30 경험치. 레벨당 100.</p>
    ${s.pass.premium ? '<p class="muted" style="color:var(--gold)">프리미엄 보상 줄이 열려 있어요.</p>' : '<button class="big-btn gold" style="margin-top:10px" data-act="tab" data-v="shop">프리미엄 열기 (상점)</button>'}
  </div>
  <div class="card"><div class="pass-row" style="font-weight:900"><span class="lv">Lv</span><span>무료</span><span>프리미엄</span></div>
  ${PASS_REWARDS.map((r) => {
    const reach = r.level <= pp.level;
    const fc = s.pass.claimedFree.includes(r.level), pc = s.pass.claimedPremium.includes(r.level);
    const cell = (track: 'free' | 'premium', claimed: boolean, txt: string, locked: boolean) =>
      `<div class="pass-cell ${locked ? 'locked' : ''}"><span>${txt}</span>${claimed ? '✓' : reach && !locked ? `<button class="sm-btn buy" style="min-height:30px;padding:3px 9px" data-act="passClaim" data-v="${r.level}" data-t="${track}">받기</button>` : ''}</div>`;
    return `<div class="pass-row"><span class="lv">${r.level}</span>${cell('free', fc, grantText(r.free), false)}${cell('premium', pc, grantText(r.premium), !s.pass.premium)}</div>`;
  }).join('')}</div>`;
}

/* ---------- 시트(아래에서 올라오는 창) ---------- */
function sheet(inner: string, onClose?: () => void): void {
  const ov = $ov();
  ov.innerHTML = `<div class="overlay" data-act="sheetBg"><div class="sheet" role="dialog">${inner}</div></div>`;
  sheetClose = onClose ?? null;
}
let sheetClose: (() => void) | null = null;
function closeSheet(): void {
  $ov().innerHTML = '';
  const f = sheetClose; sheetClose = null; f?.();
}

function confirmSheet(title: string, body: string, ok: string, danger = false): Promise<boolean> {
  return new Promise((resolve) => {
    sheet(`<h3>${esc(title)}</h3><p class="muted">${body}</p><button class="big-btn ${danger ? 'pink' : ''}" id="c-ok">${esc(ok)}</button><div style="height:8px"></div><button class="ghost-btn" id="c-no">취소</button>`, () => resolve(false));
    (document.getElementById('c-ok') as HTMLElement).onclick = () => { sheetClose = null; $ov().innerHTML = ''; resolve(true); };
    (document.getElementById('c-no') as HTMLElement).onclick = () => closeSheet();
  });
}

/** 테스트 광고 (모의) */
export function showTestAd(): Promise<boolean> {
  return new Promise((resolve) => {
    let left = 3;
    const draw = () => {
      $ov().innerHTML = `<div class="overlay" style="align-items:center"><div class="ad-box"><div style="font-size:13px;color:#aaa">테스트 광고</div><div style="font-size:42px;margin:18px 0">📺</div><div id="ad-left" style="font-weight:900">${left}초 뒤 보상</div><div style="height:12px"></div><button class="ghost-btn" id="ad-x">닫기 (보상 없음)</button></div></div>`;
      (document.getElementById('ad-x') as HTMLElement).onclick = () => { clearInterval(iv); $ov().innerHTML = ''; resolve(false); };
    };
    draw();
    const iv = window.setInterval(() => {
      left--;
      if (left <= 0) { clearInterval(iv); $ov().innerHTML = ''; resolve(true); return; }
      const el = document.getElementById('ad-left'); if (el) el.textContent = `${left}초 뒤 보상`;
    }, 1000);
  });
}

/* ---------- 경기 ---------- */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let skipAnim = false;

function eventLine(e: BattleEvent, nameA: string, nameB: string): string {
  const who = e.actor === 'a' ? nameA : nameB;
  if (e.kind === 'ability') return `<b>${esc(who)}</b> ${esc(e.text)}${e.dmg ? ` -${e.dmg}` : ''}${e.heal ? ` 체력 +${e.heal}` : ''}`;
  if (e.kind === 'dodge') return `${esc(e.text)}`;
  if (e.kind === 'blocked') return `${esc(e.text)}`;
  if (e.kind === 'heal') return `${esc(who)} ${esc(e.text)} +${e.heal}`;
  return `<b>${esc(who)}</b> 공격 -${e.dmg}${e.kind === 'crit' ? ' <span style="color:var(--gold)">크리티컬!</span>' : ''}`;
}

async function animateDuel(r: DuelResult, a: { name: string; portrait: number; mine: boolean; frame?: string }, b: { name: string; portrait: number; frame?: string; tag?: string }, title: string): Promise<void> {
  let hpA = 100, hpB = 100;
  const lines: string[] = [];
  ui.battle = {
    html: () => `<div style="padding-top:8px"><div class="row between"><h2 style="margin:0">${esc(title)}</h2><button class="sm-btn" data-act="skip">결과 바로 보기 ⏭</button></div>
      <div class="card" style="margin-top:12px"><div class="vs">
        <div class="side">${portraitHTML({ portrait: a.portrait }, 'lg', a.mine, a.frame)}<div class="name">${esc(a.name)}</div><div class="hp"><i style="width:${hpA}%"></i></div><div class="muted">${hpA}</div></div>
        <div class="mid">VS</div>
        <div class="side">${portraitHTML({ portrait: b.portrait }, 'lg', false, b.frame)}<div class="name">${esc(b.name)} ${b.tag ?? ''}</div><div class="hp b"><i style="width:${hpB}%"></i></div><div class="muted">${hpB}</div></div>
      </div><div class="log">${lines.slice(-8).join('<br>')}</div></div></div>`,
  };
  render();
  for (const e of r.events) {
    hpA = e.hpA; hpB = e.hpB;
    lines.push(eventLine(e, a.name, b.name));
    if (!skipAnim) {
      render();
      if (e.kind === 'crit' || e.kind === 'ability') { haptic(); audio.sfx('crit'); } else if (e.kind === 'hit') audio.sfx('hit');
      await sleep(e.kind === 'heal' ? 160 : 420);
    }
  }
  hpA = r.hpA; hpB = r.hpB;
  render();
  await sleep(skipAnim ? 150 : 500);
}

async function animateTeam(r: TeamResult, me: TeamSnapshot, opp: TeamSnapshot): Promise<void> {
  const shown: number[] = [];
  ui.battle = {
    html: () => `<div style="padding-top:8px"><div class="row between"><h2 style="margin:0">5:5 팀전</h2><button class="sm-btn" data-act="skip">결과 바로 보기 ⏭</button></div>
      <div class="card" style="margin-top:12px">
        <div class="row between"><b>${esc(me.teamName)}</b><b style="font-size:22px">${shown.filter((i) => r.lanes[i]!.result.winner === 'a').length} : ${shown.filter((i) => r.lanes[i]!.result.winner === 'b').length}</b><b>${esc(opp.teamName)} ${opp.isBot ? '<span class="tag ai">AI</span>' : ''}</b></div>
        ${r.lanes.map((l, i) => {
          const done = shown.includes(i);
          const wa = l.result.winner === 'a';
          return `<div class="lane"><span>${posDef(l.pos).icon}</span><span class="nm ${done ? (wa ? 'win' : '') : ''}">${esc(l.a)}</span><span class="muted">${done ? (wa ? '◀' : '▶') : '·'}</span><span class="nm ${done ? (!wa ? 'lose' : '') : ''}" style="text-align:right">${esc(l.b)}</span></div>`;
        }).join('')}
      </div></div>`,
  };
  render();
  for (let i = 0; i < 5; i++) {
    if (!skipAnim) await sleep(650);
    shown.push(i);
    if (!skipAnim) { render(); audio.sfx(r.lanes[i]!.result.winner === 'a' ? 'hit' : 'crit'); haptic(); }
  }
  render();
  await sleep(skipAnim ? 150 : 700);
}

async function playRanked(mode: 'solo' | 'team'): Promise<void> {
  const s = S as G.GameState;
  if (ui.busy) return;
  if (!G.canPlay(s, now())) { toast('경기권이 없어요'); return; }
  ui.busy = true;
  try {
    const me = snap();
    await svc.backend.uploadSnapshot(me);
    const ticket = await svc.backend.findMatch(mode, me, [...recentOpps, ...s.blocked]);
    G.spendEnergy(s, now()); // 상대를 본 뒤 되돌릴 수 없게, 상대를 찾는 순간 경기권을 써요
    save(true);
    recentOpps.unshift(ticket.opponent.ownerId); recentOpps.length = Math.min(recentOpps.length, 5);
    const report = await svc.backend.submitMatch(ticket, me);
    skipAnim = false;
    const opp = ticket.opponent;
    const tag = opp.isBot ? '<span class="tag ai">AI</span>' : '';
    if (mode === 'solo' && report.solo) {
      const ma = aceOf(me), oa = aceOf(opp);
      await animateDuel(report.solo, { name: ma.name, portrait: ma.portrait, mine: true }, { name: oa.name, portrait: oa.portrait, frame: frameColor(opp.cosmetic.frame), tag }, '1:1 랭크전');
    } else if (report.team) {
      await animateTeam(report.team, me, opp);
    }
    const detail = mode === 'solo' ? `HP ${report.solo?.hpA}:${report.solo?.hpB} · ${tacticDef(opp.tactic).name}` : `${report.team?.winsA}:${report.team?.winsB} · ${tacticDef(opp.tactic).name}`;
    const res = G.applyRankedResult(s, mode, opp.teamName, report.oppRating, !!opp.isBot, report.win, detail, now());
    save(true);
    audio.sfx(report.win ? 'win' : 'lose');
    ui.battle = null;
    render();
    resultSheet(report.win, `${mode === 'solo' ? '1:1' : '팀전'} 레이팅 ${res.delta >= 0 ? '+' : ''}${res.delta} → ${fmt(s.rating[mode].r)}점<br>🪙 +${res.coin} · 패스 경험치 +${res.xp}<br>상대 전술: ${tacticDef(opp.tactic).icon} ${tacticDef(opp.tactic).name}`, opp);
  } catch (e) {
    console.error(e);
    ui.battle = null;
    render();
    toast('경기를 시작하지 못했어요. 잠시 뒤 다시 해 주세요');
  } finally {
    ui.busy = false;
  }
}

function resultSheet(win: boolean, body: string, opp?: TeamSnapshot): void {
  sheet(`<div class="center"><div style="font-size:46px">${win ? '🏆' : '💧'}</div><h3>${win ? '승리!' : '패배'}</h3><p class="muted">${body}</p></div>
    <button class="big-btn" data-act="closeSheet">확인</button>
    ${opp && !opp.isBot ? `<div style="height:8px"></div><div class="grid2"><button class="sm-btn" data-act="report" data-v="${esc(opp.ownerId)}">이름 신고</button><button class="sm-btn danger" data-act="block" data-v="${esc(opp.ownerId)}">이 팀 차단</button></div>` : ''}`);
}

function climbMenu(): void {
  const s = S as G.GameState;
  const cp = checkpointFloor(s.climb.best);
  sheet(`<h3>무한 도전</h3><p class="muted">에이스 ${esc(G.ace(s).name)}가 1층부터 연승으로 올라가요. 10층마다 보스(+20%)가 나와요. 지면 끝나고, 이번 주 최고 층이 순위에 올라가요. 경기권 1장으로 한 번 도전해요.</p>
    <button class="big-btn" data-act="climb" data-v="1">1층부터</button>
    ${cp > 1 ? `<div style="height:8px"></div><button class="big-btn pink" data-act="climb" data-v="${cp}">${cp}층부터 (체크포인트)</button>` : ''}
    <div style="height:8px"></div><button class="ghost-btn" data-act="closeSheet">닫기</button>`);
}

async function playClimb(start: number): Promise<void> {
  const s = S as G.GameState;
  if (ui.busy) return;
  closeSheet();
  if (!G.spendEnergy(s, now())) { toast('경기권이 없어요'); return; }
  ui.busy = true;
  save(true);
  skipAnim = false;
  const wk = s.climb.weekKey;
  const runId = mixSeed(s.accountId, now());
  const me = snap();
  const ace = aceOf(me);
  let floor = start, cleared = 0, coins = 0;
  try {
    while (cleared < 1000) {
      const opp = floorOpponent(floor, wk);
      const r = duel(fighterOf(ace, me), opp, mixSeed(runId, floor));
      const boss = isBossFloor(floor);
      if (!skipAnim) {
        await animateDuel(r, { name: ace.name, portrait: ace.portrait, mine: true }, { name: opp.name, portrait: opp.portrait }, `무한 도전 ${floor}층${boss ? ' 👑' : ''}`);
      }
      if (r.winner !== 'a') break;
      cleared++; coins += floorReward(floor); floor++;
    }
  } finally {
    const out = G.applyClimbRun(s, start, cleared, coins, now());
    save(true);
    void svc.backend.submitClimb(wk, s.climb.best, snap());
    ui.battle = null;
    ui.busy = false;
    ui.lb = null;
    render();
    audio.sfx(cleared > 0 ? 'win' : 'lose');
    resultSheet(cleared > 0, `${cleared}층 돌파 (${start}층 → ${start + cleared - (cleared > 0 ? 1 : 0)}층)${out.newBest ? ' · 이번 주 최고 기록!' : ''}<br>🪙 +${fmt(coins)} · 패스 경험치 +${out.xp}`);
  }
}

/* ---------- 설정·법적 고지·계정 삭제 ---------- */
function settingsSheet(): void {
  const s = S as G.GameState;
  sheet(`<h3>설정</h3>
    <div class="list-row"><span style="flex:1">배경음악</span><button class="sm-btn ${s.settings.bgm ? 'on' : ''}" data-act="set" data-v="bgm">${s.settings.bgm ? '켜짐' : '꺼짐'}</button></div>
    <div class="list-row"><span style="flex:1">효과음</span><button class="sm-btn ${s.settings.sfx ? 'on' : ''}" data-act="set" data-v="sfx">${s.settings.sfx ? '켜짐' : '꺼짐'}</button></div>
    <div class="list-row"><span style="flex:1">진동</span><button class="sm-btn ${s.settings.haptic ? 'on' : ''}" data-act="set" data-v="haptic">${s.settings.haptic ? '켜짐' : '꺼짐'}</button></div>
    <div class="list-row"><span style="flex:1">계정</span><span class="muted">게스트 · ${esc(acc.id.slice(0, 14))}</span></div>
    <div class="list-row"><span style="flex:1">서버 · 결제</span><span class="muted">${esc(svc.backend.name)} · ${esc(svc.store.name)}</span></div>
    <div class="list-row"><span style="flex:1">차단한 팀</span><span class="muted">${s.blocked.length}팀</span>${s.blocked.length ? '<button class="sm-btn" data-act="unblockAll">모두 풀기</button>' : ''}</div>
    <div class="grid2" style="margin-top:10px"><button class="sm-btn" data-act="legal" data-v="terms">이용약관</button><button class="sm-btn" data-act="legal" data-v="privacy">개인정보처리방침</button></div>
    <div style="height:8px"></div><button class="sm-btn danger" style="width:100%" data-act="deleteAccount">계정 삭제</button>
    <p class="muted center">버전 2.0.0 (팀 리그 첫 버전)</p>
    <button class="ghost-btn" data-act="closeSheet">닫기</button>`);
}

const LEGAL: Record<string, string> = {
  terms: `<h3>이용약관 (초안)</h3><p class="muted">출시 전에 실제 운영자 정보와 함께 다시 써야 하는 자리 표시용 문안이에요.<br><br>1. 구매한 젬과 상품은 앱스토어·플레이스토어 환불 정책을 따라요. 환불되면 지급한 젬을 회수해요.<br>2. 다른 사람을 불쾌하게 하는 팀 이름·선수 이름은 바뀌거나 이용이 제한될 수 있어요.<br>3. 랭킹 보상은 시즌이 끝난 뒤 지급돼요.</p>`,
  privacy: `<h3>개인정보처리방침 (초안)</h3><p class="muted">출시 전에 실제 운영자 정보와 문의처를 넣어야 해요.<br><br>• 모으는 정보: 게스트 계정 아이디, 팀 이름·선수 이름, 게임 기록, 구매 기록(스토어 거래 번호)<br>• 쓰는 곳: 대전 상대 연결, 순위표, 구매 지급·복원, 부정 이용 막기<br>• 다른 유저에게 보이는 것: 팀 이름, 선수 이름·능력치, 꾸미기, 레이팅<br>• 지우기: 설정 › 계정 삭제에서 바로 지울 수 있어요. 앱을 지운 뒤에는 웹페이지(출시 전 준비)에서 요청할 수 있어요.</p>`,
};

async function deleteAccountFlow(): Promise<void> {
  closeSheet();
  const ok = await confirmSheet('계정을 삭제할까요?', '팀, 선수, 젬, 레이팅, 구매 기록이 이 기기와 서버에서 모두 지워지고 되돌릴 수 없어요. 산 상품의 환불은 스토어에서 따로 요청해야 해요.', '삭제하기', true);
  if (!ok) return;
  const ok2 = await confirmSheet('정말 삭제할까요?', '마지막 확인이에요.', '네, 영구 삭제', true);
  if (!ok2) return;
  try {
    await svc.backend.deleteAccount();
    await deviceKV.remove(SAVE_KEY);
    S = null;
    acc = await svc.backend.signIn();
    ui.tab = 'home';
    render();
    toast('계정을 삭제했어요');
  } catch {
    toast('삭제하지 못했어요. 잠시 뒤 다시 해 주세요');
  }
}

/* ---------- 결제 ---------- */
async function buy(id: string): Promise<void> {
  const s = S as G.GameState;
  const p = catalog(s.seasonIdx).find((x) => x.id === id) as Product | undefined;
  if (!p || ui.busy) return;
  if (!G.canBuy(s, p)) { toast('이미 산 상품이에요'); return; }
  const label = products.find((x) => x.id === id)?.priceLabel ?? '₩' + fmt(p.priceKrw);
  if (svc.store.isTest) {
    const ok = await confirmSheet(`${p.title} (테스트 결제)`, `${esc(p.desc)}<br><br>${esc(label)} · 실제로 돈이 나가지 않아요.`, '테스트로 구매');
    if (!ok) return;
  }
  ui.busy = true; render();
  try {
    const r = await svc.store.purchase(p);
    if (!r.ok) {
      toast(r.reason === 'cancelled' ? '구매를 취소했어요' : r.reason === 'pending' ? '결제 승인을 기다리는 중이에요' : '결제하지 못했어요');
      return;
    }
    const g = G.grantPurchase(s, r.productId, r.transactionId);
    save(true);
    toast(g.ok ? `${p.title} 지급 완료` : '이미 지급된 구매예요');
    audio.sfx('win');
  } finally {
    ui.busy = false; render();
  }
}

async function restore(): Promise<void> {
  const s = S as G.GameState;
  try {
    const list = await svc.store.restore();
    let n = 0;
    for (const e of list) if (G.restoreOwnership(s, e.productId)) n++;
    save(true); render();
    toast(n ? `${n}개 상품을 복원했어요` : '복원할 상품이 없어요');
  } catch { toast('복원하지 못했어요'); }
}

/* ---------- 클릭 처리 ---------- */
async function onAct(act: string, el: HTMLElement): Promise<void> {
  const v = el.dataset.v ?? '';
  const s = S;
  audio.unlock();
  if (act !== 'skip') audio.sfx('tap');
  switch (act) {
    case 'draftPos': ui.draft.pos = v as PosId; readDraft(); render(); return;
    case 'create': return createTeam();
    case 'legal': sheet((LEGAL[v] ?? '') + '<button class="ghost-btn" data-act="closeSheet">닫기</button>'); return;
    case 'closeSheet': closeSheet(); return;
    case 'sheetBg': if (el === document.querySelector('.overlay')) closeSheet(); return;
  }
  if (!s) return;
  switch (act) {
    case 'tab': closeSheet(); ui.tab = v as Tab; if (v === 'rank') ui.lb = null; render(); window.scrollTo(0, 0); return;
    case 'settings': settingsSheet(); return;
    case 'set': { const k = v as keyof G.GameState['settings']; s.settings[k] = !s.settings[k]; audio.apply(s.settings); save(); settingsSheet(); return; }
    case 'unblockAll': s.blocked = []; save(); settingsSheet(); return;
    case 'deleteAccount': return deleteAccountFlow();
    case 'tactic': G.setTactic(s, v as Tactic); save(); render(); return;
    case 'play': return playRanked(v as 'solo' | 'team');
    case 'climbMenu': climbMenu(); return;
    case 'climb': return playClimb(Number(v) || 1);
    case 'skip': skipAnim = true; return;
    case 'offline': { const n = G.claimOffline(s, now(), false); save(); render(); toast(`🪙 +${fmt(n)}`); audio.sfx('coin'); return; }
    case 'offline2': {
      if (s.day.adDoubles >= G.AD_DOUBLE_PER_DAY) return;
      const ok = G.hasFlag(s, 'remove_ads') ? true : await svc.ads.showRewarded();
      if (!ok) { toast('광고를 끝까지 보지 않아 보상이 없어요'); return; }
      const n = G.claimOffline(s, now(), true); save(); render(); toast(`🪙 +${fmt(n)} (2배)`); audio.sfx('coin'); return;
    }
    case 'mission': if (G.claimMission(s, v)) { save(); render(); toast(`🪙${G.MISSION_REWARD.coin} 💎${G.MISSION_REWARD.gem}`); audio.sfx('coin'); } return;
    case 'seasonReward': if (G.claimSeasonReward(s, Number(v))) { save(); render(); toast('시즌 보상을 받았어요'); } return;
    case 'openPlayer': ui.openPlayer = ui.openPlayer === v ? '' : v; render(); return;
    case 'upStat': if (G.upgradeStat(s, el.dataset.p ?? '', el.dataset.s as StatId)) { save(); render(); audio.sfx('up'); haptic(); } return;
    case 'upGear': if (G.upgradeGear(s, v as GearId)) { save(); render(); audio.sfx('up'); haptic(); } return;
    case 'scout': {
      const o = scoutOffers(kstDayKey(now()), s.accountId, s.players, s.gear).find((x) => x.player.id === v);
      if (!o) return;
      const cur = s.players.find((p) => p.pos === o.player.pos) as PlayerCard;
      const ok = await confirmSheet(`${o.player.name} 영입`, `${esc(cur.name)} 선수와 바뀌어요. 내보낸 선수는 돌아오지 않아요.`, `🪙${fmt(o.price)} 영입`);
      if (ok && G.hireScout(s, o.player, o.price)) { save(); render(); toast('영입 완료'); }
      return;
    }
    case 'board': ui.board = v as Mode; ui.lb = null; render(); return;
    case 'buy': return buy(v);
    case 'restore': return restore();
    case 'buyCos': { const r = G.buyCosmetic(s, v); if (r.ok) { G.equipCosmetic(s, v); save(); render(); toast('구매하고 착용했어요'); } else toast(r.reason ?? ''); return; }
    case 'equip': if (G.equipCosmetic(s, v)) { save(); render(); } return;
    case 'gemRefill': { const r = G.gemRefillEnergy(s, now()); if (r.ok) { save(); render(); toast('경기권을 채웠어요'); } else toast(r.reason ?? ''); return; }
    case 'gemSkip': { const r = G.gemSkipOffline(s); if (r.ok) { save(); render(); toast(`🪙 +${fmt(r.coin ?? 0)}`); } else toast(r.reason ?? ''); return; }
    case 'rename': {
      sheet(`<h3>팀 이름 바꾸기</h3><input class="field" id="f-rename" maxlength="12" value="${esc(s.teamName)}"><div class="err" id="rename-err"></div><button class="big-btn" id="rename-ok">💎${GEM_RENAME_TEAM} 바꾸기</button><div style="height:8px"></div><button class="ghost-btn" data-act="closeSheet">취소</button>`);
      (document.getElementById('rename-ok') as HTMLElement).onclick = () => {
        const val = (document.getElementById('f-rename') as HTMLInputElement).value;
        const r = G.renameTeam(s, val);
        if (!r.ok) { (document.getElementById('rename-err') as HTMLElement).textContent = r.reason ?? ''; return; }
        save(); closeSheet(); render(); toast('팀 이름을 바꿨어요');
      };
      return;
    }
    case 'passClaim': if (G.claimPass(s, Number(v), el.dataset.t as 'free' | 'premium')) { save(); render(); audio.sfx('coin'); } return;
    case 'report': await svc.backend.report(v, 'name'); closeSheet(); toast('신고했어요. 확인 후 조치할게요'); return;
    case 'block': if (!s.blocked.includes(v)) s.blocked.push(v); recentOpps.push(v); save(); closeSheet(); toast('차단했어요. 다시 만나지 않아요'); return;
  }
}

function readDraft(): void {
  const t = document.getElementById('f-team') as HTMLInputElement | null;
  const a = document.getElementById('f-ace') as HTMLInputElement | null;
  if (t) ui.draft.team = t.value;
  if (a) ui.draft.ace = a.value;
}

async function refreshProducts(): Promise<void> {
  try { products = await svc.store.products(catalog(S?.seasonIdx ?? 0)); } catch (e) { console.warn('[store] 상품 목록 실패', e); }
}

async function createTeam(): Promise<void> {
  readDraft();
  const vt = validateName(ui.draft.team, 2, 12);
  if (!vt.ok) { ui.draft.err = '팀 이름: ' + vt.reason; render(); return; }
  const va = validateName(ui.draft.ace, 2, 10);
  if (!va.ok) { ui.draft.err = '선수 이름: ' + va.reason; render(); return; }
  S = G.createGame({ accountId: acc.id, teamName: ui.draft.team, aceName: ui.draft.ace, acePos: ui.draft.pos, now: now() });
  save(true);
  void svc.backend.uploadSnapshot(snap());
  void refreshProducts();
  render();
  toast('팀을 만들었어요! 먼저 무한 도전 1층부터 해 보세요');
}

/* ---------- 시작 ---------- */
export async function boot(): Promise<void> {
  svc = createServices(showTestAd);
  acc = await svc.backend.signIn();
  const raw = await deviceKV.get(SAVE_KEY);
  if (raw) {
    try { S = G.migrate(JSON.parse(raw)); } catch { S = null; }
    if (S && S.accountId !== acc.id) S = null;
  }
  if (S) {
    const n = G.tick(S, now());
    if (n.seasonEnded) toast(`${seasonLabel(n.seasonEnded.seasonIdx)}이 끝났어요. 홈에서 보상을 받으세요`);
    save(true);
    audio.apply(S.settings);
  }
  try { await svc.store.init(acc.id); } catch (e) { console.warn('[store] 초기화 실패', e); }
  await refreshProducts();
  document.addEventListener('click', (ev) => {
    const el = (ev.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
    if (!el) return;
    if (el.tagName === 'A') ev.preventDefault();
    void onAct(el.dataset.act as string, el);
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target as HTMLElement;
    if (t.id === 'f-team' || t.id === 'f-ace') readDraft();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { save(true); audio.pause(); }
    else if (S) { G.tick(S, now()); audio.apply(S.settings); render(); }
  });
  // 경기권 타이머·날짜 넘김만 가볍게 갱신 (입력 중엔 다시 그리지 않음)
  window.setInterval(() => {
    if (!S || ui.battle) return;
    const n = G.tick(S, now());
    if (n.seasonEnded) void refreshProducts();
    if (n.newDay || n.newWeek || n.seasonEnded) { save(); render(); return; }
    const pill = document.getElementById('energy-pill');
    if (pill) {
      const left = G.nextEnergyIn(S, now());
      const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
      pill.innerHTML = `⚡ ${S.energy}/${ENERGY_MAX}${S.energy < ENERGY_MAX ? ` <small>${mm}:${String(ss).padStart(2, '0')}</small>` : ''}`;
    }
  }, 1000);
  render();
  // 시험 도구가 상태를 읽을 수 있게 (출시 빌드에도 해는 없지만 필요하면 지워도 돼요)
  (window as any).__pg = { get state() { return S; }, services: svc };
}

