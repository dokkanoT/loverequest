// テストの中だけで使う値。開発用のデータを消さないよう、DBも分ける。
export const testVariables = {
  DATABASE_URL:
    'postgresql://loverequest:loverequest@127.0.0.1:5432/loverequest_test',
  BETTER_AUTH_SECRET: 'only-for-tests-only-for-tests-only-for-tests',
  BETTER_AUTH_URL: 'http://localhost:3000',
  OWNER_EMAIL: 'owner@example.com',
}

// Playwrightで動かすアプリの値。Vitestと同時に走らせても、DBを取り合わないように分ける。
export const browserTestVariables = {
  ...testVariables,
  DATABASE_URL:
    'postgresql://loverequest:loverequest@127.0.0.1:5432/loverequest_e2e',
  BETTER_AUTH_URL: 'http://localhost:3100',
}

export const ownerPassword = 'only-for-tests'
