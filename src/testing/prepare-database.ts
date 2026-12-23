import { Client } from 'pg'
import { applyMigrations } from '../db/apply-migrations.ts'
import { testVariables } from './variables.ts'

// テスト全体の前に1回だけ動く。毎回作り直すので、前のテストの残りに左右されない。
export async function setup() {
  const testUrl = new URL(testVariables.DATABASE_URL)
  const databaseName = testUrl.pathname.slice(1)
  const adminUrl = new URL('/postgres', testUrl)

  const client = new Client({ connectionString: adminUrl.href })
  try {
    await client.connect()
  } catch (error) {
    throw new Error(
      'テスト用のDBにつながりません。先に docker compose up -d db を実行してください',
      { cause: error },
    )
  }
  await client.query(`DROP DATABASE IF EXISTS ${databaseName} WITH (FORCE)`)
  await client.query(`CREATE DATABASE ${databaseName}`)
  await client.end()

  await applyMigrations(testUrl.href)
}
