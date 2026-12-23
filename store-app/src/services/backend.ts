/* ==========================================================================
   서버 인터페이스 — 화면은 이것만 알아요.
   지금은 MockBackend(기기 안 가짜 서버)가 끼워져 있고,
   실제 서비스는 SupabaseBackend(다음 단계)가 같은 약속을 지키면 돼요.
   ========================================================================== */
import type { DuelResult, TeamResult } from '../core/battle';
import type { Mode, TeamSnapshot } from '../core/types';

export interface Account {
  id: string;
  /** 'guest' = 기기 게스트 계정. 애플·구글 로그인 연결은 다음 단계 */
  kind: 'guest' | 'apple' | 'google';
  createdAt: number;
}

export interface MatchTicket {
  matchId: string;
  mode: 'solo' | 'team';
  seed: number;
  opponent: TeamSnapshot;
}

export interface MatchReport {
  matchId: string;
  mode: 'solo' | 'team';
  win: boolean;
  /** 서버가 직접 다시 계산한 결과. 실제 서버는 클라이언트가 보낸 승패를 믿지 않아요 */
  verified: boolean;
  oppRating: number;
  solo?: DuelResult;
  team?: TeamResult;
}

export interface LeaderEntry {
  rank: number;
  ownerId: string;
  teamName: string;
  score: number;
  isBot: boolean;
  isMe: boolean;
}

export interface Leaderboard {
  board: Mode;
  seasonKey: string;
  entries: LeaderEntry[];
  me: LeaderEntry | null;
  totalPlayers: number;
}

export interface Backend {
  readonly name: string;
  /** 실제 서버가 아니면 true — 화면에 '데모 서버' 표시 */
  readonly isDemo: boolean;
  signIn(): Promise<Account>;
  /** 내 팀 사진 올리기 (다른 유저가 나와 싸울 때 쓰임) */
  uploadSnapshot(s: TeamSnapshot): Promise<void>;
  /** 비슷한 점수의 상대 찾기 */
  findMatch(mode: 'solo' | 'team', me: TeamSnapshot, recentOpponents: string[]): Promise<MatchTicket>;
  /** 경기 결과 확정 — 서버가 시드와 두 팀 사진으로 다시 계산해요 */
  submitMatch(ticket: MatchTicket, me: TeamSnapshot): Promise<MatchReport>;
  submitClimb(weekKey: string, bestFloor: number, me: TeamSnapshot): Promise<void>;
  leaderboard(board: Mode, me: TeamSnapshot, myScore: number): Promise<Leaderboard>;
  report(ownerId: string, reason: string): Promise<void>;
  /** 계정과 서버에 있는 내 데이터 모두 삭제 */
  deleteAccount(): Promise<void>;
  /** 서버 시각 (실제 서버는 서버 시계를 돌려줘요) */
  now(): number;
}
