import { defineConfig } from 'vite';

// Capacitor는 앱 안에서 파일을 상대 경로로 읽어요. base를 './'로 둬야 iOS·안드로이드에서 그림·소리가 깨지지 않아요.
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2020', assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['test/**/*.test.ts'] },
} as any);
