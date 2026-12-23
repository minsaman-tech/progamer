/* ==========================================================================
   프로게이머 키우기 — 앱인토스(토스 앱) SDK 브리지 (window.ProgamerPlatform)

   게임 본체(src/legacy/game.js)의 Platform 어댑터가 이 브리지의 함수를
   우선 호출하고, 브리지가 없거나 실패하면 게임 자체의 웹 폴백
   (localStorage → 메모리)으로 동작해요.

   연결된 SDK (@apps-in-toss/web-framework 3.13.0)
   - Storage    : storageGet / storageSet / storageRemove (토스 밖·실패 시 localStorage)
   - Clipboard  : copyText (Clipboard.setText → navigator.clipboard → execCommand)
   - Share      : share (Share.sendMessage → navigator.share → copyText)
   - Device     : haptic (Device.triggerHaptic, 실패 무시)
   - Ads        : showRewardedAd / adsAvailable — 공식 순서
                  isSupported() → loadFullScreenAd → loaded → showFullScreenAd
                  → userEarnedReward(보상) → dismissed(resolve) / onError·타임아웃(false)
                  광고 비활성화(초기 출시·검토용) — AD_GROUP_ID가 비어 있어 adsAvailable()=false가 되고
                  게임의 광고 버튼은 자동 숨김돼요. 사업자 등록 후 콘솔에서 실제 adGroupId를 발급받으면
                  채워서 다시 켜면 됨.
   - backEvent  : setModalOpen(true/false)로 구독/해제 — 모달·시트가 열려 있을 때만
                  구독해 뒤로가기로 먼저 닫고, 없으면 토스 기본 뒤로가기 동작
   - 게임센터 리더보드(submitScore/openLeaderboard)·닉네임 서버 중복확인
     (checkNickname)은 아직 미연결이라 브리지에 넣지 않아요.
     (게임은 이를 안전한 no-op / 기기 내 중복 검사로 처리)
   ========================================================================== */
import {
  Ads,
  Analytics,
  Clipboard,
  Device,
  SafeArea,
  Share,
  Storage as TossStorage,
  graniteEvent,
} from '@apps-in-toss/web-framework';

/** 리워드 광고 그룹 ID — 콘솔 `인앱 광고`에서 발급받으면 여기만 채우면 돼요. */
// 광고 비활성화(초기 출시·검토용). 사업자 등록 후 콘솔에서 실제 adGroupId를 발급받으면 채워서 다시 켜면 됨.
export const AD_GROUP_ID = '';

const STORAGE_TIMEOUT_MS = 2000;
/** 광고 로드(~loaded)·표시 시작(~show) 응답 대기 제한 — 15초 안에 응답이 없으면 실패(false)로 처리 */
const AD_RESPONSE_TIMEOUT_MS = 15000;
/** userEarnedReward 뒤 dismissed가 오지 않을 때(Android 토스앱 5.255.0 등) 보상 확정을 기다리는 유예 */
const AD_REWARD_FALLBACK_MS = 3000;

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export interface ProgamerPlatformBridge {
  /** 'toss' = 토스 앱 웹뷰(Storage SDK), 'web' = 일반 브라우저(localStorage) */
  mode: 'toss' | 'web';
  storageGet(key: string): Promise<string | null>;
  storageSet(key: string, value: string): Promise<void>;
  storageRemove(key: string): Promise<void>;
  copyText(text: string): Promise<boolean>;
  share(payload: { title?: string; text: string }): Promise<ShareResult>;
  haptic(): void;
  adsAvailable(): boolean;
  showRewardedAd(): Promise<boolean>;
  setModalOpen(open: boolean): void;
  logEvent(name: string, params?: Record<string, unknown>): void;
}

declare global {
  interface Window {
    ProgamerPlatform?: ProgamerPlatformBridge;
    __pgBack?: () => boolean;
  }
}

/* ---------------- 환경 감지 ---------------- */

// 앱인토스 SDK도 `window.ReactNativeWebView == null`로 웹뷰 여부를 판별해요.
export function isTossWebView(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { ReactNativeWebView?: unknown; __appsInTossConstants?: unknown };
  return w.ReactNativeWebView != null || w.__appsInTossConstants != null;
}

function storageSupported(): boolean {
  try {
    return typeof TossStorage.getItem === 'function';
  } catch {
    return false;
  }
}

function adsSupported(): boolean {
  try {
    // isSupported()는 호스트 상수가 없으면 undefined를 돌려줄 수 있어서 항상 불리언으로 정규화해요.
    return !!(Ads.loadFullScreenAd.isSupported() && Ads.showFullScreenAd.isSupported());
  } catch {
    return false;
  }
}

function adsReady(): boolean {
  return isTossWebView() && AD_GROUP_ID.trim() !== '' && adsSupported();
}

/* ---------------- localStorage 도우미 ---------------- */

function localGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function localSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* 저장소를 못 쓰는 환경이면 조용히 넘어감 */
  }
}
function localRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* 무시 */
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/* ---------------- Storage ---------------- */

async function storageGet(key: string): Promise<string | null> {
  const local = localGet(key);
  if (isTossWebView() && storageSupported()) {
    try {
      const fromToss = await withTimeout(TossStorage.getItem(key), STORAGE_TIMEOUT_MS);
      if (typeof fromToss === 'string') {
        localSet(key, fromToss); // 웹 폴백·디버그용 미러
        return fromToss;
      }
      // 토스 저장소에 없고 localStorage에만 있으면 토스 저장소로 옮겨요.
      if (local != null) {
        try {
          void TossStorage.setItem(key, local).catch(() => undefined);
        } catch {
          /* 무시 */
        }
        return local;
      }
      return null;
    } catch (err) {
      console.warn('[progamer] Storage.getItem 실패 — localStorage 값을 사용합니다.', err);
    }
  }
  return local;
}

async function storageSet(key: string, value: string): Promise<void> {
  const str = String(value);
  localSet(key, str); // 즉시 폴백 + 미러
  if (isTossWebView() && storageSupported()) {
    try {
      await withTimeout(TossStorage.setItem(key, str), STORAGE_TIMEOUT_MS);
    } catch (err) {
      console.warn('[progamer] Storage.setItem 실패 — localStorage 값은 유지돼요.', key, err);
    }
  }
}

async function storageRemove(key: string): Promise<void> {
  localRemove(key);
  if (isTossWebView() && storageSupported()) {
    try {
      await withTimeout(TossStorage.removeItem(key), STORAGE_TIMEOUT_MS);
    } catch (err) {
      console.warn('[progamer] Storage.removeItem 실패', key, err);
    }
  }
}

/* ---------------- Clipboard / Share ---------------- */

function legacyExecCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

async function copyText(text: string): Promise<boolean> {
  if (isTossWebView()) {
    try {
      await Clipboard.setText(text);
      return true;
    } catch (err) {
      console.warn('[progamer] Clipboard.setText 실패 — 웹 클립보드로 대체합니다.', err);
    }
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.warn('[progamer] navigator.clipboard 쓰기 실패', err);
  }
  return legacyExecCopy(text);
}

function isCancelError(err: unknown): boolean {
  const e = err as { name?: string; code?: string; message?: string } | null;
  const txt = String((e && (e.name || e.code || e.message)) || '').toLowerCase();
  return txt.indexOf('cancel') >= 0 || txt.indexOf('abort') >= 0;
}

async function share(payload: { title?: string; text: string }): Promise<ShareResult> {
  const text = payload.text;
  if (isTossWebView()) {
    try {
      await Share.sendMessage({ message: text });
      return 'shared';
    } catch (err) {
      if (isCancelError(err)) return 'cancelled';
      console.warn('[progamer] Share.sendMessage 실패 — 웹 공유/복사로 대체합니다.', err);
    }
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title: payload.title, text });
      return 'shared';
    }
  } catch (err) {
    if (isCancelError(err)) return 'cancelled';
  }
  const ok = await copyText(text);
  return ok ? 'copied' : 'failed';
}

/* ---------------- 햅틱 ---------------- */

function haptic(): void {
  if (isTossWebView()) {
    try {
      void Promise.resolve(Device.triggerHaptic({ type: 'tickWeak' })).catch(() => undefined);
      return;
    } catch {
      /* 미지원 버전이면 무시 */
    }
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(18);
  } catch {
    /* 무시 */
  }
}

/* ---------------- 리워드 광고 ---------------- */

/* 토스 공식 가이드 흐름:
     1) Ads.loadFullScreenAd.isSupported() / Ads.showFullScreenAd.isSupported() 확인 (adsReady)
     2) Ads.loadFullScreenAd 호출 → 'loaded' 이벤트 수신 후에만 Ads.showFullScreenAd 호출
     3) 'userEarnedReward' 를 받았을 때만 rewarded = true → 'dismissed' 에서 resolve(true)
        ('dismissed' 만으로는 보상을 주지 않아요 — 중간에 닫으면 rewarded=false 그대로 false)
     4) onError / 'failedToShow' / 15초 응답 타임아웃 → resolve(false)
   타임아웃은 '로드'와 '표시 시작' 단계에만 적용해요. 광고가 화면에 뜬 뒤에는
   사용자가 보는 시간이 자유로우므로 타이머로 끊지 않고 콜백 이벤트로만 판단해요.
   (토스 가이드: 광고 호출 후 응답이 없을 때만 타임아웃, 표시 후엔 이벤트 기반 처리) */
function showRewardedAd(): Promise<boolean> {
  if (!adsReady()) return Promise.resolve(false);
  const adGroup = AD_GROUP_ID.trim();

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let rewarded = false;
    let loadCleanup: (() => void) | null = null;
    let showCleanup: (() => void) | null = null;
    let loadTimer: ReturnType<typeof setTimeout> | null = null;
    let showTimer: ReturnType<typeof setTimeout> | null = null;
    let rewardTimer: ReturnType<typeof setTimeout> | null = null;

    const clearTimers = () => {
      if (loadTimer) clearTimeout(loadTimer);
      if (showTimer) clearTimeout(showTimer);
      if (rewardTimer) clearTimeout(rewardTimer);
      loadTimer = null;
      showTimer = null;
      rewardTimer = null;
    };

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimers();
      try {
        loadCleanup?.();
      } catch {
        /* 무시 */
      }
      try {
        showCleanup?.();
      } catch {
        /* 무시 */
      }
      resolve(ok);
    };

    const stopShowTimer = () => {
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
    };

    const show = () => {
      if (settled) return;
      if (loadTimer) {
        clearTimeout(loadTimer);
        loadTimer = null;
      }
      // 로드 타임아웃은 여기서 끝 — 광고가 떴는지(show)만 잠시 더 지켜본다.
      try {
        showCleanup = Ads.showFullScreenAd({
          options: { adGroupId: adGroup },
          onEvent: (event) => {
            switch (event.type) {
              case 'show':
              case 'impression':
              case 'clicked':
                // 광고 화면이 실제로 떴어요. 여기부터는 사용자가 보는 시간이라 타이머로 끊지 않아요.
                stopShowTimer();
                break;
              case 'userEarnedReward':
                // 보상 획득. 곧이어 dismissed가 오면 그때 true로 끝내고,
                // 오지 않으면(구버전 토스앱 등) 잠시 뒤 true로 확정한다.
                rewarded = true;
                stopShowTimer();
                if (!rewardTimer) rewardTimer = setTimeout(() => finish(true), AD_REWARD_FALLBACK_MS);
                break;
              case 'dismissed':
                finish(rewarded);
                break;
              case 'failedToShow':
                finish(false);
                break;
              default:
                break;
            }
          },
          onError: () => finish(false),
        });
      } catch (err) {
        console.warn('[progamer] showFullScreenAd 호출 실패', err);
        finish(false);
        return;
      }
      // showFullScreenAd 호출 후 15초 안에 'show' 이벤트가 없으면 실패로 처리해요.
      if (!showTimer) showTimer = setTimeout(() => finish(false), AD_RESPONSE_TIMEOUT_MS);
    };

    try {
      loadCleanup = Ads.loadFullScreenAd({
        options: { adGroupId: adGroup },
        onEvent: (event) => {
          if (event.type === 'loaded') show();
        },
        onError: (err) => {
          console.warn('[progamer] 리워드 광고 로드 실패', err);
          finish(false);
        },
      });
    } catch (err) {
      console.warn('[progamer] loadFullScreenAd 호출 실패', err);
      finish(false);
      return;
    }

    // 로드 단계 타임아웃: 15초 안에 'loaded'가 오지 않으면 실패(false).
    loadTimer = setTimeout(() => finish(false), AD_RESPONSE_TIMEOUT_MS);
  });
}

/* ---------------- 뒤로가기(backEvent) — 모달이 열릴 때만 구독 ---------------- */

let unsubscribeBack: (() => void) | null = null;

function setModalOpen(open: boolean): void {
  if (!isTossWebView()) return;
  if (open) {
    if (unsubscribeBack) return;
    try {
      const unsubscribe = graniteEvent.addEventListener('backEvent', {
        onEvent: () => {
          try {
            window.__pgBack?.();
          } catch (err) {
            console.error('[progamer] backEvent 처리 중 오류', err);
          }
        },
        onError: (err) => console.error('[progamer] backEvent 오류', err),
      });
      unsubscribeBack = typeof unsubscribe === 'function' ? unsubscribe : null;
    } catch (err) {
      console.warn('[progamer] backEvent 구독 실패', err);
    }
  } else if (unsubscribeBack) {
    try {
      unsubscribeBack();
    } catch {
      /* 무시 */
    }
    unsubscribeBack = null;
  }
}

/* ---------------- 분석 로그 ---------------- */

function logEvent(name: string, params?: Record<string, unknown>): void {
  if (!isTossWebView()) return;
  try {
    const flat: Record<string, string | number | boolean | null | undefined> = {
      log_name: name,
    };
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v == null || typeof v === 'object') continue;
        flat[k] = v as string | number | boolean;
      }
    }
    void Promise.resolve(
      Analytics.log({ log_type: 'event', ...flat } as Parameters<typeof Analytics.log>[0]),
    ).catch(() => undefined);
  } catch {
    /* 분석 로그 실패는 게임에 영향 없음 */
  }
}

/* ---------------- 상단 안전 여백 (토스 게임형 풀스크린 WebView) ----------------
   게임형 미니앱은 상태바(시계·노치/다이나믹 아일랜드·배터리)와 우측 상단
   ⋯|X 플로팅 캡슐이 WebView 화면 위에 겹쳐요. 토스 웹뷰일 때만 html에
   `pg-toss` 클래스를 달아 CSS가 상단 안전 여백을 잡게 하고, 네이티브가
   알려주는 SafeArea.top(있으면)을 `--pg-toss-inset-top`으로 넘겨요.
   실제 계산은 style.css의 `html.pg-toss { --pg-safe-top: ... }`에서:
     max(env(safe-area-inset-top), var(--pg-toss-inset-top), 54px) + 44px
   (env가 0으로 오는 웹뷰에서도 최소 54+44=98px로 캡슐 아래로 내려가요) */
const TOSS_SAFE_TOP_MAX = 80;

function applyTossSafeArea(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.add('pg-toss');
  const setTop = (value: unknown) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return;
    root.style.setProperty('--pg-toss-inset-top', `${Math.min(n, TOSS_SAFE_TOP_MAX)}px`);
  };
  try {
    const insets = SafeArea.get() as { top?: unknown } | null | undefined;
    if (insets) setTop(insets.top);
  } catch (err) {
    console.warn('[progamer] SafeArea.get 실패 — CSS env/최소 하한값으로 계산합니다.', err);
  }
  try {
    SafeArea.subscribe({
      onEvent: (data) => {
        if (data) setTop((data as { top?: unknown }).top);
      },
    });
  } catch (err) {
    console.warn('[progamer] SafeArea.subscribe 실패 — 기본 안전 여백을 유지합니다.', err);
  }
}

/* ---------------- 설치 ---------------- */

export function installProgamerPlatform(): ProgamerPlatformBridge {
  const inToss = isTossWebView();
  if (inToss) applyTossSafeArea();
  const bridge: ProgamerPlatformBridge = {
    mode: inToss ? 'toss' : 'web',
    storageGet,
    storageSet,
    storageRemove,
    copyText,
    share,
    haptic,
    adsAvailable: adsReady,
    showRewardedAd,
    setModalOpen,
    logEvent,
  };
  if (typeof window !== 'undefined') window.ProgamerPlatform = bridge;
  console.info('[progamer] platform bridge ready', {
    mode: bridge.mode,
    ads: bridge.adsAvailable() ? 'toss' : 'unavailable',
  });
  return bridge;
}
