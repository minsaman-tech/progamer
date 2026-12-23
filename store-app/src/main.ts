import './ui/styles.css';
import { boot } from './ui/app';

boot().catch((e) => {
  console.error('[progamer] 시작 실패', e);
  const app = document.getElementById('app');
  if (app) app.innerHTML = '<p style="padding:24px">게임을 시작하지 못했어요. 앱을 다시 열어 주세요.</p>';
});
