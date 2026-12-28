import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import {
  saveOutingRecord,
  submitOutingRecord,
} from '@/server/services/outing-record-service'
import { listOutings } from '@/server/services/outing-service'
import { deleteEverything } from '@/testing/delete-everything'

const email = 'owner@example.com'

async function createUser() {
  const [user] = await getDatabase()
    .insert(users)
    .values({ name: 'owner', email })
    .returning({ id: users.id })

  if (!user) {
    throw new Error('ユーザーを作れませんでした')
  }

  return user.id
}

beforeEach(deleteEverything)

test('日にちが未定のものを先頭に、新しい順で返す。中止したものは出さない', async () => {
  const userId = await createUser()
  await insertSampleData(getDatabase(), email)

  const outings = await listOutings(userId)

  expect(outings.map((outing) => outing.number)).toEqual([10, 9, 7, 4, 3, 1])
})

test('行ってきたのに、記録が確定していないデートだけ、記録がいると分かる', async () => {
  const userId = await createUser()
  await insertSampleData(getDatabase(), email)
  const readReviewRequired = async () =>
    (await listOutings(userId))
      .filter((outing) => outing.isReviewRequired)
      .map((outing) => outing.number)
  const emptyRecord = {
    id: crypto.randomUUID(),
    costYen: null,
    impression: null,
    fun: null,
    talk: null,
    closeness: null,
    nextPlan: null,
    discovery: null,
    incident: null,
  }

  const withoutRecord = await readReviewRequired()
  await saveOutingRecord(userId, 7, emptyRecord)
  const withDraft = await readReviewRequired()
  await submitOutingRecord(userId, 7)

  expect(withoutRecord).toEqual([7])
  expect(withDraft).toEqual([7])
  expect(await readReviewRequired()).toEqual([])
})
