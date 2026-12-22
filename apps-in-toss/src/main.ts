/* ==========================================================================
   프로게이머 키우기 — 앱인토스(.ait) 웹 진입점
   1) 스타일 로드
   2) window.ProgamerPlatform 브리지 설치 (게임 스크립트보다 먼저)
   3) 게임 본체 모듈 실행
   ========================================================================== */
import './styles/style.css';
import { installProgamerPlatform } from './platform';

installProgamerPlatform();

import('./legacy/game.js').catch((err) => {
  console.error('[progamer] 게임 초기화 실패', err);
});
