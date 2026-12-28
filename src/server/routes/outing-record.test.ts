import { eq } from 'drizzle-orm'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outingRecords } from '@/db/schema/outing-records'
import { outings } from '@/db/schema/outings'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson, sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

// 架空のデータの番号。#7 と #9 と #6 には、記録がない。
const mergedNumber = 7
const draftNumber = 9
const closedNumber = 6
const submittedNumber = 1

function createRecord() {
  return {
    id: crypto.randomUUID(),
    costYen: 1200,
    impression: '古い図鑑を2冊見つけた。',
    fun: 'H',
    talk: 'L',
    closeness: 'N',
    nextPlan: 'L',
    discovery: 'H',
    incident: 'N',
  }
}

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

function saveRecord(number: number, record: object, Cookie: string) {
  return sendJson('PUT', `/api/outings/${number}/record`, record, Cookie)
}

function submitRecord(number: number, Cookie: string) {
  return postJson(`/api/outings/${number}/record/submit`, {}, Cookie)
}

async function fetchRecord(number: number, Cookie: string) {
  const response = await app.request(`/api/outings/${number}`, {
    headers: { Cookie },
  })
  const { outing } = await response.json()
  return outing.record
}

// 書き込みがあれば更新日時が変わるので、行を丸ごと比べる。
function readAllRecords() {
  return getDatabase().select().from(outingRecords).orderBy(outingRecords.id)
}

async function setStatus(
  number: number,
  status: 'draft' | 'merged' | 'closed',
) {
  await getDatabase()
    .update(outings)
    .set({ status })
    .where(eq(outings.number, number))
}

beforeEach(deleteEverything)

test.each([
  ['計画中', draftNumber],
  ['行ってきた', mergedNumber],
])('%sデートに保存すると、下書きとして同じ内容が返る', async (_, number) => {
  const Cookie = await signUpWithSampleData()
  const record = createRecord()
  const recordBefore = await fetchRecord(number, Cookie)

  const response = await saveRecord(number, record, Cookie)

  expect(recordBefore).toBeNull()
  expect(response.status).toBe(200)
  expect(await fetchRecord(number, Cookie)).toEqual({
    ...record,
    submittedAt: null,
  })
})

test.each([
  ['同じ端末から', true],
  ['別の端末から、別のidで', false],
])(
  '%sもう一度保存すると、丸ごと置き換わり、記録は1つのまま',
  async (_, isSameId) => {
    const Cookie = await signUpWithSampleData()
    const first = createRecord()
    const second = {
      ...createRecord(),
      ...(isSameId && { id: first.id }),
      costYen: null,
      impression: null,
      fun: null,
    }
    const others = await readAllRecords()

    await saveRecord(mergedNumber, first, Cookie)
    const response = await saveRecord(mergedNumber, second, Cookie)
    const records = await readAllRecords()

    expect(response.status).toBe(200)
    expect(await fetchRecord(mergedNumber, Cookie)).toEqual({
      ...second,
      id: first.id,
      submittedAt: null,
    })
    expect(records.filter((record) => record.id !== first.id)).toEqual(others)
  },
)

test('同時に保存しても、記録は1つだけ残る', async () => {
  const Cookie = await signUpWithSampleData()
  const others = await readAllRecords()

  const responses = await Promise.all(
    Array.from({ length: 5 }, () =>
      saveRecord(mergedNumber, createRecord(), Cookie),
    ),
  )

  expect(responses.map((response) => response.status)).toEqual(
    Array(5).fill(200),
  )
  expect(await readAllRecords()).toHaveLength(others.length + 1)
})

test('6項目に空があっても確定できる。ほかの記録は変わらない', async () => {
  const Cookie = await signUpWithSampleData()
  const others = await readAllRecords()
  await saveRecord(mergedNumber, { ...createRecord(), talk: null }, Cookie)

  const response = await submitRecord(mergedNumber, Cookie)
  const { id, talk, submittedAt } = await fetchRecord(mergedNumber, Cookie)
  const records = await readAllRecords()

  expect(response.status).toBe(200)
  expect(talk).toBeNull()
  expect(submittedAt).not.toBeNull()
  expect(records.filter((record) => record.id !== id)).toEqual(others)
})

test('確定したあとも直せる。下書きには戻らず、確定した日時も変わらない', async () => {
  const Cookie = await signUpWithSampleData()
  const { id, submittedAt } = await fetchRecord(submittedNumber, Cookie)
  const record = createRecord()

  const response = await saveRecord(submittedNumber, record, Cookie)

  expect(response.status).toBe(200)
  expect(await fetchRecord(submittedNumber, Cookie)).toEqual({
    ...record,
    id,
    submittedAt,
  })
})

test.each(['draft', 'merged', 'closed'] as const)(
  'もう確定していれば、デートが %s でも成功を返し、何も書き込まない',
  async (status) => {
    const Cookie = await signUpWithSampleData()
    await setStatus(submittedNumber, status)
    const before = await readAllRecords()

    const response = await submitRecord(submittedNumber, Cookie)

    expect(response.status).toBe(200)
    expect(await readAllRecords()).toEqual(before)
  },
)

test('下書きがあっても、計画中か中止なら確定を断る', async () => {
  const Cookie = await signUpWithSampleData()
  await saveRecord(draftNumber, createRecord(), Cookie)
  const before = await readAllRecords()

  const refusedDraft = await submitRecord(draftNumber, Cookie)
  await setStatus(draftNumber, 'closed')
  const refusedClosed = await submitRecord(draftNumber, Cookie)

  expect(refusedDraft.status).toBe(409)
  expect((await refusedDraft.json()).error.code).toBe('merge_required')
  expect(refusedClosed.status).toBe(409)
  expect((await refusedClosed.json()).error.code).toBe('reopen_required')
  expect(await readAllRecords()).toEqual(before)
})

test('一度も保存していなければ、確定を断る', async () => {
  const Cookie = await signUpWithSampleData()

  const response = await submitRecord(mergedNumber, Cookie)

  expect(response.status).toBe(409)
  expect((await response.json()).error.code).toBe('record_required')
  expect(await fetchRecord(mergedNumber, Cookie)).toBeNull()
})

test('中止したデートには保存できない', async () => {
  const Cookie = await signUpWithSampleData()

  const response = await saveRecord(closedNumber, createRecord(), Cookie)

  expect(response.status).toBe(409)
  expect((await response.json()).error.code).toBe('reopen_required')
  expect(await fetchRecord(closedNumber, Cookie)).toBeNull()
})

test.each([
  ['決まった3つ以外の段階', { fun: 'X' }],
  ['マイナスの金額', { costYen: -1 }],
  ['送り忘れた項目', { impression: undefined }],
])('%sがあれば400を返し、前の記録を残す', async (_, mistake) => {
  const Cookie = await signUpWithSampleData()
  const before = await readAllRecords()

  const response = await saveRecord(
    submittedNumber,
    { ...createRecord(), ...mistake },
    Cookie,
  )

  expect(response.status).toBe(400)
  expect(await readAllRecords()).toEqual(before)
})

test('ほかの人のデートは404で、記録も変わらない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)
  const before = await readAllRecords()

  for (const number of [submittedNumber, mergedNumber, draftNumber]) {
    const saved = await saveRecord(number, createRecord(), Cookie)
    const submitted = await submitRecord(number, Cookie)

    expect([saved.status, submitted.status]).toEqual([404, 404])
  }

  expect(await readAllRecords()).toEqual(before)
})
