import { defineConfig } from '@apps-in-toss/web-framework/config';

// defineConfig의 공식 타입에는 표시 이름 필드가 없지만, 콘솔·빌드 메타용으로 함께 남겨 둔다.
type ProgamerAppsInTossConfig = Parameters<typeof defineConfig>[0] & {
  displayName?: string;
};

const progamerConfig: ProgamerAppsInTossConfig = {
  // 앱인토스 콘솔에 등록할 appName과 정확히 같아야 한다. (intoss://progamer-raising)
  appName: 'progamer-raising',
  displayName: '프로게이머 키우기',
  // 3.x에서는 deprecated이고 생략해도 기본 토스 블루가 적용된다. 게임 시안의 네온 시안 사용.
  brand: { primaryColor: '#00e5ff' },
  webView: {},
  // 실제로 쓰는 권한만: 커리어 카드/공유 문구 복사(Clipboard.setText)
  permissions: [{ name: 'clipboard', access: 'write' }],
  webBundleDir: 'dist',
};

export default defineConfig(progamerConfig);
