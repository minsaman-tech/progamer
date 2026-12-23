/* ==========================================================================
   서비스 전환 지점 (여기 한 곳만 바꾸면 돼요)
   .env 의 VITE_BACKEND / VITE_STORE / VITE_ADS 로 고릅니다. 값이 없으면 모두 모의(mock).
   ========================================================================== */
import { MockAds, NoAds, type AdsService } from './ads';
import type { Backend } from './backend';
import { MockBackend } from './mockBackend';
import { MockStore } from './mockStore';
import { RevenueCatStore } from './revenueCatStore';
import { deviceKV } from './storage';
import type { StoreService } from './store';

export interface Services {
  backend: Backend;
  store: StoreService;
  ads: AdsService;
}

const env = (import.meta as any).env ?? {};

export function createServices(showTestAd: () => Promise<boolean>): Services {
  // ① 서버
  let backend: Backend;
  switch (env.VITE_BACKEND) {
    case 'supabase':
      // 다음 단계: SupabaseBackend(server/supabase/README.md 참고)를 만들어 여기서 돌려줘요.
      console.warn('[services] Supabase 백엔드는 아직 없어요. 모의 서버로 돌아갑니다.');
      backend = new MockBackend(deviceKV);
      break;
    default:
      backend = new MockBackend(deviceKV);
  }
  // ② 결제
  let store: StoreService;
  if (env.VITE_STORE === 'revenuecat') {
    const ios = /iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent ?? '');
    store = new RevenueCatStore(ios ? env.VITE_RC_IOS_KEY ?? '' : env.VITE_RC_ANDROID_KEY ?? '');
  } else {
    store = new MockStore(deviceKV);
  }
  // ③ 광고
  const ads: AdsService = env.VITE_ADS === 'none' ? new NoAds() : new MockAds(showTestAd);
  return { backend, store, ads };
}
