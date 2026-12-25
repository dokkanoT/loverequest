import { defineConfig } from '@playwright/test'
import { browserTestVariables } from './src/testing/variables.ts'

const baseURL = browserTestVariables.BETTER_AUTH_URL

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/prepare.ts',
  // 同じDBを使うので、同時に走らせない。
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    // 登録できるのは1回だけなので、ほかのテストの前に1度だけ動かす。
    { name: 'sign-up', testMatch: '*.setup.ts' },
    {
      name: 'phone',
      dependencies: ['sign-up'],
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop',
      dependencies: ['sign-up'],
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    // 公開するものと同じ、本番用のビルドで確かめる。
    command: `pnpm build && pnpm start --port ${new URL(baseURL).port}`,
    url: `${baseURL}/api/health`,
    env: browserTestVariables,
    timeout: 120_000,
  },
})
