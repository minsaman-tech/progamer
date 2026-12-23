/* 한국 시간 기준 날짜·주·시즌. 실제 서비스에서는 서버 시간을 넣어 기기 시계 조작을 막아요. */
const KST = 9 * 3600_000;
const DAY = 86_400_000;
const WEEK = 7 * DAY;
export const SEASON_WEEKS = 4;
/** 시즌 기준일: 2026-12-28(월) 00:00 KST */
export const SEASON_ANCHOR = Date.UTC(2026, 11, 28) - KST;

export function kstDayKey(ms: number): string {
  return new Date(ms + KST).toISOString().slice(0, 10);
}

/** 그 주 월요일 00:00 KST의 시각 */
export function weekStart(ms: number): number {
  const k = ms + KST;
  const dayIdx = Math.floor(k / DAY);
  const dow = (dayIdx + 3) % 7; // 1970-01-01은 목요일 → 월요일=0
  return (dayIdx - dow) * DAY - KST;
}
export function weekKey(ms: number): string {
  return kstDayKey(weekStart(ms));
}

/** 기준일 전(출시 전 시험 기간)은 시즌 1로 묶어요 */
export function seasonIndex(ms: number): number {
  return Math.max(0, Math.floor((weekStart(ms) - SEASON_ANCHOR) / (WEEK * SEASON_WEEKS)));
}
export function seasonStart(idx: number): number {
  return SEASON_ANCHOR + idx * WEEK * SEASON_WEEKS;
}
export function seasonEnd(idx: number): number {
  return seasonStart(idx + 1);
}
/** 시즌 표시 번호(1부터) */
export function seasonLabel(idx: number): string {
  return `시즌 ${idx + 1}`;
}

export function formatLeft(ms: number): string {
  if (ms <= 0) return '곧';
  const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / 3600_000), m = Math.floor((ms % 3600_000) / 60_000);
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return `${h}시간 ${m}분`;
  return `${Math.max(1, m)}분`;
}
