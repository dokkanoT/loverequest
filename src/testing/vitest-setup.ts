import { prepareDatabase } from './prepare-database.ts'
import { testVariables } from './variables.ts'

// テスト全体の前に1回だけ動く。
export async function setup() {
  await prepareDatabase(testVariables.DATABASE_URL)
}
