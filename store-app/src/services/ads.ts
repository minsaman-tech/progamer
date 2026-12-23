/* 보상형 광고 인터페이스. 실제 서비스는 AdMob(@capacitor-community/admob 등)으로 바꿔요. */
export interface AdsService {
  readonly name: string;
  available(): boolean;
  /** 끝까지 봤을 때만 true */
  showRewarded(): Promise<boolean>;
}

export class NoAds implements AdsService {
  readonly name = 'none';
  available() { return false; }
  async showRewarded() { return false; }
}

/** 테스트 광고: 2초짜리 화면을 띄우고 끝나면 보상 (화면 쪽에서 오버레이를 그려요) */
export class MockAds implements AdsService {
  readonly name = 'mock';
  constructor(private show: () => Promise<boolean>) {}
  available() { return true; }
  showRewarded() { return this.show(); }
}
