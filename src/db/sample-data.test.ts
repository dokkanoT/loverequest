import { sql } from 'drizzle-orm'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { ideas } from '@/db/schema/ideas'
import { outings } from '@/db/schema/outings'
import { partners } from '@/db/schema/partners'
import { signUp } from '@/testing/owner'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

async function deleteEverything() {
  await getDatabase().execute(sql`TRUNCATE users CASCADE`)
}

beforeEach(deleteEverything)
afterEach(deleteEverything)

test('デートとIssueの番号が、重ならずに次の番号の手前まで続く', async () => {
  await signUp(OWNER_EMAIL)
  await insertSampleData(getDatabase(), OWNER_EMAIL)

  const [partner] = await getDatabase().select().from(partners)
  const numberedRows = [
    ...(await getDatabase().select({ number: outings.number }).from(outings)),
    ...(await getDatabase().select({ number: ideas.number }).from(ideas)),
  ]
  const numbers = numberedRows.map((row) => row.number).sort((a, b) => a - b)

  expect(partner?.nickname).toBe('とも')
  expect(numbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  expect(partner?.nextNumber).toBe(11)
})

test('もうデータがあれば、足さずに止まる', async () => {
  await signUp(OWNER_EMAIL)
  await insertSampleData(getDatabase(), OWNER_EMAIL)

  await expect(insertSampleData(getDatabase(), OWNER_EMAIL)).rejects.toThrow(
    'もうデータが入っている',
  )
  expect(await getDatabase().select().from(partners)).toHaveLength(1)
})

test('登録がまだなら、先にすることを伝えて止まる', async () => {
  await expect(insertSampleData(getDatabase(), OWNER_EMAIL)).rejects.toThrow(
    '先に /login で',
  )
})
