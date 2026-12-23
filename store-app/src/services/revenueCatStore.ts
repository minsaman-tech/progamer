/* ==========================================================================
   RevenueCatStore — 실제 스토어 결제 연결 초안 (아직 쓰지 않아요, 시험 안 됨)

   연결 순서 (계정이 생긴 뒤):
   1) npm i @revenuecat/purchases-capacitor && npx cap sync
   2) RevenueCat 대시보드에서 앱 2개(iOS·Android) 만들고 공개 SDK 키를 .env에 넣기
   3) 앱스토어 커넥트·플레이 콘솔에 catalog.ts와 같은 상품 아이디로 상품 등록
   4) services/index.ts에서 VITE_STORE=revenuecat
   5) 서버(Supabase)에 RevenueCat 웹훅을 연결해 젬 지급·환불 회수를 서버가 하게 바꾸기

   여기서는 패키지를 import하지 않고, 앱에 플러그인이 설치됐을 때
   Capacitor가 만들어 주는 window.Capacitor.Plugins.Purchases를 찾아서 써요.
   ========================================================================== */
import type { Product } from '../core/catalog';
import { krw, type Entitlement, type PurchaseResult, type StoreProduct, type StoreService } from './store';

type AnyPlugin = Record<string, (args?: unknown) => Promise<any>>;

function plugin(): AnyPlugin | null {
  const cap = (globalThis as any).Capacitor;
  return (cap?.Plugins?.Purchases as AnyPlugin) ?? null;
}

export class RevenueCatStore implements StoreService {
  readonly name = 'revenuecat';
  readonly isTest = false;
  private cache = new Map<string, any>();
  constructor(private apiKey: string) {}

  async init(accountId: string): Promise<void> {
    const p = plugin();
    if (!p || !this.apiKey) throw new Error('RevenueCat 플러그인이나 키가 없어요');
    await p.configure!({ apiKey: this.apiKey, appUserID: accountId });
  }

  async products(catalog: Product[]): Promise<StoreProduct[]> {
    const p = plugin();
    if (!p) return catalog.map((c) => ({ ...c, priceLabel: krw(c.priceKrw) }));
    const res = await p.getProducts!({ productIdentifiers: catalog.map((c) => c.id) });
    for (const sp of res?.products ?? []) this.cache.set(sp.identifier, sp);
    return catalog.map((c) => ({ ...c, priceLabel: this.cache.get(c.id)?.priceString ?? krw(c.priceKrw) }));
  }

  async purchase(product: Product): Promise<PurchaseResult> {
    const p = plugin();
    const sp = this.cache.get(product.id);
    if (!p || !sp) return { ok: false, reason: 'not_available' };
    try {
      const res = await p.purchaseStoreProduct!({ product: sp });
      const tx = res?.transaction?.transactionIdentifier ?? res?.customerInfo?.originalAppUserId + ':' + Date.now();
      return { ok: true, productId: product.id, transactionId: String(tx) };
    } catch (e: any) {
      if (e?.userCancelled || e?.code === '1') return { ok: false, reason: 'cancelled' };
      return { ok: false, reason: 'failed', message: String(e?.message ?? e) };
    }
  }

  async restore(): Promise<Entitlement[]> {
    const p = plugin();
    if (!p) return [];
    const res = await p.restorePurchases!();
    const nonSub = res?.customerInfo?.nonSubscriptionTransactions ?? [];
    return nonSub.map((t: any) => ({ productId: t.productIdentifier, transactionId: t.transactionIdentifier }));
  }
}
