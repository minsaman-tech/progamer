/* 기기 저장소: localStorage → 메모리 순으로 폴백.
   Capacitor 앱에서는 @capacitor/preferences로 바꾸면 iOS가 저장소를 비울 때도 안전해요(다음 단계). */
export interface KV {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

const mem = new Map<string, string>();
function ls(): Storage | null {
  try {
    const s = globalThis.localStorage;
    if (!s) return null;
    s.setItem('__pg_t', '1');
    s.removeItem('__pg_t');
    return s;
  } catch {
    return null;
  }
}

export const deviceKV: KV = {
  async get(k) { const s = ls(); return s ? s.getItem(k) : (mem.get(k) ?? null); },
  async set(k, v) { const s = ls(); if (s) s.setItem(k, v); else mem.set(k, v); },
  async remove(k) { const s = ls(); if (s) s.removeItem(k); else mem.delete(k); },
};

export function memoryKV(): KV {
  const m = new Map<string, string>();
  return {
    async get(k) { return m.get(k) ?? null; },
    async set(k, v) { m.set(k, v); },
    async remove(k) { m.delete(k); },
  };
}
