import { defineConfig } from 'vite';

// 앱인토스 번들은 webBundleDir(dist) 폴더를 통째로 .ait에 담아 미니앱 origin에서 서빙한다.
// 에셋 경로가 상대 경로가 되도록 base: './' 을 쓴다.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
  },
});
