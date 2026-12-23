import { defineConfig } from 'vitest/config'
import { testVariables } from './src/testing/variables.ts'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['src/**/*.test.ts'],
    env: testVariables,
    globalSetup: './src/testing/prepare-database.ts',
    // 同じDBを使うので、ファイルを同時に走らせない。
    fileParallelism: false,
  },
})
