import { eq, ne } from 'drizzle-orm'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outingRecords } from '@/db/schema/outing-records'
import { outings } from '@/db/schema/outings'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables
const today = '2027-01-05'

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

async function setHeldOn(number: number, heldOn: string | null) {
  await getDatabase()
    .update(outings)
    .set({ heldOn })
    .where(eq(outings.number, number))
}

async function readOuting(number: number) {
  const [outing] = await getDatabase()
    .select({ status: outings.status, heldOn: outings.heldOn })
    .from(outings)
    .where(eq(outings.number, number))
  return outing
}

beforeEach(deleteEverything)

test.each([
  ['今日', today],
  ['過ぎた日', '2026-12-31'],
])('日にちが%sなら、そのままMergeできる', async (_, heldOn) => {
  const Cookie = await signUpWithSampleData()
  await setHeldOn(9, heldOn)

  const response = await postJson('/api/outings/9/merge', { today }, Cookie)

  expect(response.status).toBe(200)
  expect(await readOuting(9)).toEqual({ status: 'merged', heldOn })
})

test.each([
  ['未定', null, 'held_on_required'],
  ['まだ先', '2027-01-06', 'not_held_yet'],
])(
  '日にちが%sなら断り、行ってきた日を付ければMergeできる',
  async (_, heldOn, code) => {
    const Cookie = await signUpWithSampleData()
    await setHeldOn(9, heldOn)

    const refused = await postJson('/api/outings/9/merge', { today }, Cookie)
    const { error } = await refused.json()
    const outingAfterRefusal = await readOuting(9)
    const accepted = await postJson(
      '/api/outings/9/merge',
      { today, heldOn: '2027-01-04' },
      Cookie,
    )

    expect(refused.status).toBe(409)
    expect(error.code).toBe(code)
    expect(outingAfterRefusal).toEqual({ status: 'draft', heldOn })
    expect(accepted.status).toBe(200)
    expect(await readOuting(9)).toEqual({
      status: 'merged',
      heldOn: '2027-01-04',
    })
  },
)

test('2回目のMergeは成功として扱い、日にちを変えない', async () => {
  const Cookie = await signUpWithSampleData()
  await setHeldOn(9, '2027-01-04')
  await postJson('/api/outings/9/merge', { today }, Cookie)

  const response = await postJson(
    '/api/outings/9/merge',
    { today, heldOn: '2027-01-01' },
    Cookie,
  )

  expect(response.status).toBe(200)
  expect(await readOuting(9)).toEqual({
    status: 'merged',
    heldOn: '2027-01-04',
  })
})

test('Closeしたデートは、Reopenするまで Mergeできない', async () => {
  const Cookie = await signUpWithSampleData()
  await setHeldOn(9, today)

  const closed = await postJson('/api/outings/9/close', {}, Cookie)
  const refused = await postJson('/api/outings/9/merge', { today }, Cookie)
  const { error } = await refused.json()
  await postJson('/api/outings/9/reopen', {}, Cookie)
  const merged = await postJson('/api/outings/9/merge', { today }, Cookie)

  expect(closed.status).toBe(200)
  expect(refused.status).toBe(409)
  expect(error.code).toBe('reopen_required')
  expect(merged.status).toBe(200)
})

test('行ってきたデートは中止にできないが、Reopenで計画中に戻せる。記録は残る', async () => {
  const Cookie = await signUpWithSampleData()
  const recordsBefore = await getDatabase().select().from(outingRecords)

  const refused = await postJson('/api/outings/1/close', {}, Cookie)
  const statusAfterRefusal = (await readOuting(1))?.status
  const reopened = await postJson('/api/outings/1/reopen', {}, Cookie)

  expect(refused.status).toBe(409)
  expect(statusAfterRefusal).toBe('merged')
  expect(reopened.status).toBe(200)
  expect((await readOuting(1))?.status).toBe('draft')
  expect(await getDatabase().select().from(outingRecords)).toEqual(
    recordsBefore,
  )
})

test.each(['merge', 'close', 'reopen'])(
  'ほかの人のデートは、%s できない',
  async (action) => {
    const Cookie = readCookie(await signUp(OWNER_EMAIL))
    const otherEmail = 'someone@example.com'
    await getDatabase()
      .insert(users)
      .values({ name: 'someone', email: otherEmail })
    await insertSampleData(getDatabase(), otherEmail)
    const before = await getDatabase().select().from(outings)

    for (const { number } of before) {
      const response = await postJson(
        `/api/outings/${number}/${action}`,
        { today, heldOn: today },
        Cookie,
      )
      expect(response.status).toBe(404)
    }

    expect(await getDatabase().select().from(outings)).toEqual(before)
  },
)

test('付け直した日にちがまだ先なら、断る', async () => {
  const Cookie = await signUpWithSampleData()
  await setHeldOn(9, null)

  const response = await postJson(
    '/api/outings/9/merge',
    { today, heldOn: '2027-01-06' },
    Cookie,
  )
  const { error } = await response.json()

  expect(response.status).toBe(409)
  expect(error.code).toBe('not_held_yet')
  expect(await readOuting(9)).toEqual({ status: 'draft', heldOn: null })
})

test.each([
  ['close', 'closed'],
  ['reopen', 'draft'],
])('2回目の %s も成功として扱い、何も書き込まない', async (action, status) => {
  const Cookie = await signUpWithSampleData()
  // 書き込みがあれば更新日時が変わるので、行を丸ごと比べる。
  const readRow = () =>
    getDatabase().select().from(outings).where(eq(outings.number, 9))

  const first = await postJson(`/api/outings/9/${action}`, {}, Cookie)
  const rowAfterFirst = await readRow()
  const second = await postJson(`/api/outings/9/${action}`, {}, Cookie)

  expect([first.status, second.status]).toEqual([200, 200])
  expect(rowAfterFirst).toMatchObject([{ status }])
  expect(await readRow()).toEqual(rowAfterFirst)
})

test.each([
  [9, 'merge'],
  [9, 'close'],
  [6, 'reopen'],
])('#%i を %s しても、ほかのデートは変わらない', async (number, action) => {
  const Cookie = await signUpWithSampleData()
  const readOthers = () =>
    getDatabase()
      .select()
      .from(outings)
      .where(ne(outings.number, number))
      .orderBy(outings.number)
  const before = await readOthers()

  const response = await postJson(
    `/api/outings/${number}/${action}`,
    { today, heldOn: today },
    Cookie,
  )

  expect(response.status).toBe(200)
  expect(await readOthers()).toEqual(before)
})
