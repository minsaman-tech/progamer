export type PosId = 'dealer' | 'tanker' | 'support' | 'jungle' | 'sniper';
export type StatId = 'reflex' | 'aim' | 'strategy' | 'mental' | 'hp';
export type Stats = Record<StatId, number>;
export type GearId = 'keyboard' | 'mouse' | 'headset' | 'chair';
export type Gear = Record<GearId, number>;
export type Tactic = 'attack' | 'defense' | 'rush';
export type Mode = 'solo' | 'team' | 'climb';

export interface PlayerCard {
  id: string;
  name: string;
  pos: PosId;
  stats: Stats;
  /** 초상화 번호 (0~16): 0~8 = char-1..9, 9~16 = rival-1..8 */
  portrait: number;
}

export interface Cosmetic {
  uniform: string;
  frame: string;
}

/** 다른 유저가 싸우게 되는 내 팀의 '사진'. 서버에 올라가는 건 이것뿐이에요. */
export interface TeamSnapshot {
  ownerId: string;
  teamName: string;
  aceId: string;
  players: PlayerCard[];
  gear: Gear;
  tactic: Tactic;
  cosmetic: Cosmetic;
  rating: { solo: number; team: number };
  /** 서버(또는 모의 서버)가 만든 연습 상대면 true — 화면에 'AI 상대'로 표시해요 */
  isBot?: boolean;
  updatedAt: number;
}
