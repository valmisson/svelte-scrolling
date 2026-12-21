import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // Vite's default client conditions plus the one that resolves the `#`
    // subpath imports of package.json to the `.ts` files in `src/`, as in
    // tsconfig.json.
    conditions: [
      'svelte-scrolling-source',
      'module',
      'browser',
      'development|production'
    ]
  },
  test: {
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
    // The library depends on layout and scrolling APIs, so the tests run in
    // a real browser. The npm scripts pick Chromium with `--browser`; CI
    // also runs Firefox and WebKit.
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [
        { browser: 'chromium' },
        { browser: 'firefox' },
        { browser: 'webkit' }
      ]
    },
    coverage: {
      // V8 coverage only works in Chromium.
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/types/**'],
      thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100
      }
    }
  }
})
