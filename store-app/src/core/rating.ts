/* 레이팅(엘로)·티어·시즌 초기화 */
export const START_RATING = 1000;
export const PLACEMENT_GAMES = 10;

export interface RatingRec {
  r: number;
  games: number;
  wins: number;
  peak: number;
}
export function newRating(): RatingRec {
  return { r: START_RATING, games: 0, wins: 0, peak: START_RATING };
}

export function expected(r: number, opp: number): number {
  return 1 / (1 + Math.pow(10, (opp - r) / 400));
}

export function kFactor(games: number): number {
  return games < PLACEMENT_GAMES ? 40 : 24;
}

export function ratingDelta(rec: RatingRec, opp: number, win: boolean): number {
  const d = Math.round(kFactor(rec.games) * ((win ? 1 : 0) - expected(rec.r, opp)));
  // 이겼는데 0점, 졌는데 0점이 되지 않게 최소 1점
  if (win) return Math.max(1, d);
  return Math.min(-1, d);
}

export function applyRating(rec: RatingRec, opp: number, win: boolean): { rec: RatingRec; delta: number } {
  const delta = ratingDelta(rec, opp, win);
  const r = Math.max(0, rec.r + delta);
  return { rec: { r, games: rec.games + 1, wins: rec.wins + (win ? 1 : 0), peak: Math.max(rec.peak, r) }, delta };
}

export interface Tier {
  id: string;
  name: string;
  min: number;
  color: string;
  emblem: string;
  seasonGems: number;
  frame?: string;
}
export const TIERS: Tier[] = [
  { id: 'bronze', name: '브론즈', min: 0, color: '#c98a5a', emblem: 'assets/tier-bronze.webp', seasonGems: 50 },
  { id: 'silver', name: '실버', min: 1100, color: '#c8d3ea', emblem: 'assets/tier-silver.webp', seasonGems: 100 },
  { id: 'gold', name: '골드', min: 1250, color: '#ffc94d', emblem: 'assets/tier-gold.webp', seasonGems: 150 },
  { id: 'platinum', name: '플래티넘', min: 1400, color: '#2ee6a8', emblem: 'assets/tier-platinum.webp', seasonGems: 200 },
  { id: 'diamond', name: '다이아', min: 1550, color: '#1ee6ff', emblem: 'assets/tier-diamond.webp', seasonGems: 300, frame: 'frame_diamond' },
  { id: 'master', name: '마스터', min: 1700, color: '#ff3ea5', emblem: 'assets/tier-challenger.webp', seasonGems: 400, frame: 'frame_master' },
];
export const CHALLENGER: Tier = { id: 'challenger', name: '챌린저', min: 1700, color: '#f5f7ff', emblem: 'assets/tier-challenger.webp', seasonGems: 500, frame: 'frame_challenger' };
export const CHALLENGER_SLOTS = 100;

/** rank: 리더보드 순위(1부터). 마스터 이상이면서 상위 100명이면 챌린저 */
export function tierOf(r: number, rank?: number): Tier {
  let t = TIERS[0] as Tier;
  for (const x of TIERS) if (r >= x.min) t = x;
  if (t.id === 'master' && rank != null && rank <= CHALLENGER_SLOTS) return CHALLENGER;
  return t;
}

export function nextTier(r: number): Tier | null {
  return TIERS.find((t) => t.min > r) ?? null;
}

export function seasonResetRating(r: number): number {
  return Math.round(START_RATING + (r - START_RATING) / 2);
}
