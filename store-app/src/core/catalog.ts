/* ==========================================================================
   판매 상품 목록 — 앱스토어 커넥트·플레이 콘솔에 등록할 상품 아이디와 똑같이 맞춰요.
   원칙: 능력치·장비를 직접 파는 상품 없음, 확률형(뽑기) 상품 없음.
   가격은 예시예요. 실제 가격은 스토어가 돌려주는 현지화 가격을 화면에 보여줘요.
   ========================================================================== */
export type ProductKind = 'consumable' | 'non_consumable';

export interface Grant {
  gem?: number;
  coin?: number;
  cosmetics?: string[];
  flags?: Array<'remove_ads' | 'starter' | 'season_pass'>;
}

export interface Product {
  id: string;
  kind: ProductKind;
  title: string;
  desc: string;
  /** 예시 가격 (원). 모의 결제와 화면 기본값에만 써요 */
  priceKrw: number;
  grant: Grant;
  /** 계정당 한 번만 살 수 있는 상품 */
  once?: boolean;
  badge?: string;
}

/** 시즌 패스는 시즌마다 새 상품 아이디를 써요 (예: pass_s1, pass_s2) */
export function seasonPassId(seasonIdx: number): string {
  return `pass_s${seasonIdx + 1}`;
}

export function catalog(seasonIdx: number): Product[] {
  return [
    { id: 'gems_80', kind: 'consumable', title: '젬 80', desc: '젬 80', priceKrw: 1100, grant: { gem: 80 } },
    { id: 'gems_550', kind: 'consumable', title: '젬 550', desc: '젬 500 + 보너스 50', priceKrw: 5500, grant: { gem: 550 } },
    { id: 'gems_1400', kind: 'consumable', title: '젬 1,400', desc: '젬 1,200 + 보너스 200', priceKrw: 12000, grant: { gem: 1400 }, badge: '인기' },
    { id: 'gems_4200', kind: 'consumable', title: '젬 4,200', desc: '젬 3,500 + 보너스 700', priceKrw: 33000, grant: { gem: 4200 } },
    { id: 'starter_pack', kind: 'non_consumable', title: '스타터 팩', desc: '젬 300 · 코인 5,000 · 유니폼 「루키 네온」', priceKrw: 4400,
      grant: { gem: 300, coin: 5000, cosmetics: ['uni_rookie_neon'], flags: ['starter'] }, once: true, badge: '1회 한정' },
    { id: seasonPassId(seasonIdx), kind: 'non_consumable', title: '시즌 패스', desc: '이번 시즌 프리미엄 보상 줄 열기 (젬 합계 1,000 · 유니폼 2종 · 테두리 1종)', priceKrw: 9900,
      grant: { flags: ['season_pass'] }, once: true },
    { id: 'remove_ads', kind: 'non_consumable', title: '광고 제거', desc: '광고 보상을 광고 없이 바로 받아요 (하루 횟수는 같아요)', priceKrw: 5500,
      grant: { flags: ['remove_ads'] }, once: true },
  ];
}

export function productById(id: string, seasonIdx: number): Product | undefined {
  return catalog(seasonIdx).find((p) => p.id === id);
}

/* ---------- 꾸미기 아이템 (젬으로 사거나 보상으로 받음) ---------- */
export interface CosmeticItem {
  id: string;
  kind: 'uniform' | 'frame';
  name: string;
  /** 유니폼 색 (hue-rotate 각도) 또는 테두리 색 */
  value: string;
  gemPrice: number | null; // null = 판매 안 함(보상 전용)
}
export const COSMETICS: CosmeticItem[] = [
  { id: 'uni_default', kind: 'uniform', name: '기본 유니폼', value: '0', gemPrice: null },
  { id: 'uni_crimson', kind: 'uniform', name: '크림슨', value: '140', gemPrice: 300 },
  { id: 'uni_forest', kind: 'uniform', name: '포레스트', value: '-80', gemPrice: 300 },
  { id: 'uni_violet', kind: 'uniform', name: '바이올렛', value: '60', gemPrice: 300 },
  { id: 'uni_rookie_neon', kind: 'uniform', name: '루키 네온', value: '-40', gemPrice: null },
  { id: 'uni_pass_aurora', kind: 'uniform', name: '오로라(시즌 패스)', value: '100', gemPrice: null },
  { id: 'uni_pass_sunset', kind: 'uniform', name: '선셋(시즌 패스)', value: '170', gemPrice: null },
  { id: 'frame_none', kind: 'frame', name: '테두리 없음', value: 'transparent', gemPrice: null },
  { id: 'frame_gold', kind: 'frame', name: '골드 테두리', value: '#ffc94d', gemPrice: 200 },
  { id: 'frame_cyan', kind: 'frame', name: '시안 테두리', value: '#1ee6ff', gemPrice: 200 },
  { id: 'frame_pass', kind: 'frame', name: '시즌 패스 테두리', value: '#ff3ea5', gemPrice: null },
  { id: 'frame_diamond', kind: 'frame', name: '다이아 시즌 테두리', value: '#7ff3ff', gemPrice: null },
  { id: 'frame_master', kind: 'frame', name: '마스터 시즌 테두리', value: '#ff6fd8', gemPrice: null },
  { id: 'frame_challenger', kind: 'frame', name: '챌린저 시즌 테두리', value: '#ffffff', gemPrice: null },
];
export function cosmeticById(id: string): CosmeticItem | undefined {
  return COSMETICS.find((c) => c.id === id);
}

/* ---------- 젬으로 사는 편의 기능 (하루 상한 있음) ---------- */
export const GEM_REFILL_ENERGY = { price: 60, perDay: 2 };
export const GEM_SKIP_OFFLINE = { price: 80, hours: 4, perDay: 1 };
export const GEM_RENAME_TEAM = 100;
