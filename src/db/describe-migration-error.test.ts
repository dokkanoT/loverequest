import { sql } from 'drizzle-orm'
import { expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { describeMigrationError } from '@/db/describe-migration-error'

test('失敗したSQLと番号は出し、表に入っている値は出さない', async () => {
  const castToInteger = sql`SELECT content::integer FROM (SELECT 'him' || 'itsu' AS content)`
  const error = await getDatabase()
    .execute(castToInteger)
    .catch((reason: unknown) => reason)

  // 本文に値が混ざるエラーで試していることを、先に確かめる。
  expect(String((error as Error).cause)).toContain('himitsu')

  expect(describeMigrationError(error)).toContain('22P02')
  expect(describeMigrationError(error)).toContain('SELECT content::integer')
  expect(describeMigrationError(error)).not.toContain('himitsu')
})

test('つながらないときは、接続先を出さない', () => {
  const error = Object.assign(new Error('getaddrinfo ENOTFOUND db.example'), {
    code: 'ENOTFOUND',
  })

  expect(describeMigrationError(error)).toBe(
    'マイグレーションを当てられませんでした(ENOTFOUND)',
  )
})
