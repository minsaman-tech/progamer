/* ==========================================================================
   결제 인터페이스 — 화면은 이것만 알아요.
   MockStore: 계정 없이 시험하는 가짜 결제 (실제 돈이 나가지 않아요)
   RevenueCatStore: 실제 앱스토어·플레이스토어 결제 (초안, 아직 연결 안 됨)
   ========================================================================== */
import type { Product } from '../core/catalog';

export interface StoreProduct extends Product {
  /** 스토어가 돌려주는 현지화 가격 문자열 (예: ₩5,500) */
  priceLabel: string;
}

export type PurchaseResult =
  | { ok: true; productId: string; transactionId: string }
  | { ok: false; reason: 'cancelled' | 'failed' | 'pending' | 'not_available'; message?: string };

export interface Entitlement {
  productId: string;
  transactionId: string;
}

export interface StoreService {
  readonly name: string;
  readonly isTest: boolean;
  init(accountId: string): Promise<void>;
  products(catalog: Product[]): Promise<StoreProduct[]>;
  purchase(product: Product): Promise<PurchaseResult>;
  /** 비소모형 구매 복원 (애플 가이드라인 3.1.1) */
  restore(): Promise<Entitlement[]>;
}

export function krw(n: number): string {
  return '₩' + n.toLocaleString('ko-KR');
}
