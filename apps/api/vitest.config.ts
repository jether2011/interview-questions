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
    // mongodb-memory-server uses a shared binary cache lock; parallel test files
    // race that lock. Vitest 4+ replaced poolOptions with this top-level switch.
    fileParallelism: false
  }
});
