import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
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

test('行ってきたのに記録がないデートだけ、記録がいると分かる', async () => {
  const userId = await createUser()
  await insertSampleData(getDatabase(), email)

  const outings = await listOutings(userId)
  const reviewRequired = outings.filter((outing) => outing.isReviewRequired)

  expect(reviewRequired.map((outing) => outing.title)).toEqual(['古本市めぐり'])
})
