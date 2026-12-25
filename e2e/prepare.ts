import { prepareDatabase } from '../src/testing/prepare-database.ts'
import { browserTestVariables } from '../src/testing/variables.ts'

// テスト全体の前に1回だけ動く。
export default async function prepare() {
  await prepareDatabase(browserTestVariables.DATABASE_URL)
}
