import type { GearId, PosId, StatId, Tactic } from './types';

export interface PositionDef {
  id: PosId;
  name: string;
  icon: string;
  desc: string;
  bonus: Partial<Record<StatId, number>>;
  passive: { name: string; desc: string };
  ability: { name: string; desc: string };
}

/* 기존 토스 버전의 포지션 5종을 그대로 가져왔어요. 상대도 같은 패시브·어빌리티를 써요. */
export const POSITIONS: PositionDef[] = [
  { id: 'dealer', name: '딜러', icon: '🎯', desc: '화력 담당', bonus: { aim: 4, reflex: 2 },
    passive: { name: '화력 집중', desc: '크리티컬 확률 18% → 30%, 에임이 높을수록 조금 더 올라가요.' },
    ability: { name: '풀버스트', desc: '상대에게 기본 공격의 약 2배 피해를 줘요.' } },
  { id: 'tanker', name: '탱커', icon: '🛡️', desc: '앞라인 버티기', bonus: { hp: 4, mental: 2 },
    passive: { name: '철벽', desc: '받는 피해가 25% 줄어요.' },
    ability: { name: '방벽 전개', desc: '체력 20 회복, 2턴 동안 받는 피해 절반.' } },
  { id: 'support', name: '서포터', icon: '💚', desc: '팀을 살리는 손', bonus: { strategy: 4, mental: 2 },
    passive: { name: '응원 버프', desc: '매 턴 체력을 2 회복해요. 팀전에서는 팀 전체 공격을 올려요.' },
    ability: { name: '버프 오버드라이브', desc: '체력 12 회복, 남은 경기 공격 +40%.' } },
  { id: 'jungle', name: '정글러', icon: '🌿', desc: '맵 전체를 읽는 눈', bonus: { strategy: 3, reflex: 3 },
    passive: { name: '갱킹 루트', desc: '경기 첫 공격 피해 +70%.' },
    ability: { name: '기습 갱킹', desc: '피해를 주고 상대의 다음 반격을 1회 막아요.' } },
  { id: 'sniper', name: '스나이퍼', icon: '🔭', desc: '한 발의 집중력', bonus: { aim: 5, mental: 1 },
    passive: { name: '약점 조준', desc: '상대 체력 35% 이하면 피해 +50%, 크리티컬 2.2배.' },
    ability: { name: '헤드샷', desc: '확정 큰 피해. 상대 체력 35% 이하면 50% 더.' } },
];
export const POS_ORDER: PosId[] = ['dealer', 'tanker', 'support', 'jungle', 'sniper'];
export function posDef(id: PosId): PositionDef {
  return POSITIONS.find((p) => p.id === id) as PositionDef;
}

export const STATS: Array<{ id: StatId; name: string; icon: string; desc: string }> = [
  { id: 'reflex', name: '반응속도', icon: '⚡', desc: '선공 판정·회피(최대 15%)' },
  { id: 'aim', name: '에임', icon: '🎯', desc: '크리티컬 확률(최대 +12%p)' },
  { id: 'strategy', name: '전략', icon: '🧠', desc: '주는 피해(최대 +15%)' },
  { id: 'mental', name: '멘탈', icon: '🔥', desc: '지고 있을 때 피해(최대 +20%)' },
  { id: 'hp', name: '체력', icon: '💪', desc: '연습 수익 상한 시간(최대 +4시간)' },
];
export const STAT_IDS: StatId[] = ['reflex', 'aim', 'strategy', 'mental', 'hp'];

export const GEAR: Array<{ id: GearId; name: string; icon: string }> = [
  { id: 'keyboard', name: '키보드', icon: '⌨️' },
  { id: 'mouse', name: '마우스', icon: '🖱️' },
  { id: 'headset', name: '헤드셋', icon: '🎧' },
  { id: 'chair', name: '게이밍 의자', icon: '💺' },
];
export const GEAR_IDS: GearId[] = ['keyboard', 'mouse', 'headset', 'chair'];
export const GRADE_NAMES = ['일반', '고급', '희귀', '레전드', '신화', '초월', '불멸', '월드챔피언'];
export const GRADE_COLORS = ['#9fb0d8', '#2ee6a8', '#9d6bff', '#ffc94d', '#ff3ea5', '#1ee6ff', '#ff8a3d', '#f5f7ff'];
/** 등급별 누적 전투력 보너스 — 장비는 팀 전체 선수에게 적용돼요 */
export const GRADE_BONUS = [0, 6, 12, 18, 26, 36, 48, 62];
/** 다음 등급으로 올리는 코인 비용 */
export const GEAR_COSTS = [220, 650, 1600, 3000, 5500, 10000, 18000];

export const TACTICS: Array<{ id: Tactic; name: string; icon: string; desc: string; beats: Tactic }> = [
  { id: 'attack', name: '공격형', icon: '⚔️', desc: '주는 피해 +6%, 받는 피해 +4%', beats: 'rush' },
  { id: 'defense', name: '수비형', icon: '🛡️', desc: '받는 피해 -6%, 주는 피해 -3%', beats: 'attack' },
  { id: 'rush', name: '속공형', icon: '💨', desc: '선공 판정 반응속도 +4, 첫 2턴 피해 +3%', beats: 'defense' },
];
/** 상성에서 이기면 주는 피해 +12% */
export const COUNTER_TEXT = '상성 우위면 주는 피해 +12%';
export function tacticDef(id: Tactic) {
  return TACTICS.find((t) => t.id === id) as (typeof TACTICS)[number];
}

export const NAME_A = ['번개', '새벽', '폭풍', '그림자', '불꽃', '얼음', '질풍', '무적', '황금', '심야', '폭주', '고요한', '날쌘', '묵직한', '반짝이는', '잠자는'];
export const NAME_B = ['늑대', '매', '호랑이', '여우', '용', '곰', '독수리', '표범', '기사', '해적', '닌자', '로봇', '유령', '왕', '검사', '사수'];
export const TEAM_A = ['서울', '부산', '네온', '블루', '레드', '퍼플', '골든', '아이언', '스톰', '나이트', '썬더', '피닉스'];
export const TEAM_B = ['울브즈', '드래곤즈', '팬서스', '이글스', '샤크스', '타이탄즈', '나이츠', '레이븐스', '바이퍼즈', '코메츠'];

export const PORTRAIT_COUNT = 17;
export function portraitSrc(i: number): string {
  const n = ((i % PORTRAIT_COUNT) + PORTRAIT_COUNT) % PORTRAIT_COUNT;
  return n < 9 ? `assets/char-${n + 1}.webp` : `assets/rival-${n - 8}.webp`;
}

export const ENERGY_MAX = 5;
export const ENERGY_REGEN_MIN = 15;
export const OFFLINE_BASE_HOURS = 8;
