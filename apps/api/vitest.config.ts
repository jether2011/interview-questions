import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';

export default defineConfig({
  plugins: [
    // SWC emit decorator metadata correctly (esbuild does not) — required for NestJS DI
    swc.vite()
  ],
  test: {
    include: ['test/**/*.spec.ts'],
    testTimeout: 90000,
    hookTimeout: 90000,
    pool: 'forks',
    poolOptions: { forks: { singleFork: true } }
  }
});
