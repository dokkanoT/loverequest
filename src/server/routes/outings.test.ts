import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

beforeEach(deleteEverything)

test('GET /api/outings は、自分のデートの一覧を返す', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)

  const response = await app.request('/api/outings', { headers: { Cookie } })
  const { outings } = await response.json()

  expect(response.status).toBe(200)
  expect(outings).toHaveLength(6)
  expect(outings[0]).toMatchObject({ number: 10, title: '陶芸体験' })
})

test('GET /api/outings は、ほかの人のデートを返さない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)

  const response = await app.request('/api/outings', { headers: { Cookie } })

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ outings: [] })
})
