import type { Product } from '../core/catalog';
import type { KV } from './storage';
import { krw, type Entitlement, type PurchaseResult, type StoreProduct, type StoreService } from './store';

const OWN_KEY = 'pg-mock-store-owned';

/** 테스트 결제: 실제 결제창 대신 확인만 하고 바로 성공해요. 비소모형은 '복원'을 시험할 수 있게 따로 기억해요. */
export class MockStore implements StoreService {
  readonly name = 'mock';
  readonly isTest = true;
  private seq = 0;
  /** 시험용: 다음 결제를 실패/취소로 만들기 */
  nextResult: 'ok' | 'cancelled' | 'failed' = 'ok';
  constructor(private kv: KV) {}

  async init(): Promise<void> {}

  async products(catalog: Product[]): Promise<StoreProduct[]> {
    return catalog.map((p) => ({ ...p, priceLabel: krw(p.priceKrw) }));
  }

  async purchase(product: Product): Promise<PurchaseResult> {
    await new Promise((r) => setTimeout(r, 400));
    const mode = this.nextResult;
    this.nextResult = 'ok';
    if (mode === 'cancelled') return { ok: false, reason: 'cancelled' };
    if (mode === 'failed') return { ok: false, reason: 'failed', message: '테스트 실패' };
    const transactionId = `mock-${Date.now().toString(36)}-${(this.seq++).toString(36)}`;
    if (product.kind === 'non_consumable') {
      const owned = await this.owned();
      owned.push({ productId: product.id, transactionId });
      await this.kv.set(OWN_KEY, JSON.stringify(owned));
    }
    return { ok: true, productId: product.id, transactionId };
  }

  async restore(): Promise<Entitlement[]> {
    return this.owned();
  }

  private async owned(): Promise<Entitlement[]> {
    const raw = await this.kv.get(OWN_KEY);
    try { return raw ? (JSON.parse(raw) as Entitlement[]) : []; } catch { return []; }
  }

  async clear(): Promise<void> { await this.kv.remove(OWN_KEY); }
}
