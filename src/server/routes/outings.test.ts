import { eq, inArray } from 'drizzle-orm'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outingRecords } from '@/db/schema/outing-records'
import { outingStops } from '@/db/schema/outing-stops'
import { outings } from '@/db/schema/outings'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson, sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

async function changeRecord(
  number: number,
  changes: Partial<typeof outingRecords.$inferInsert>,
) {
  const outingIds = getDatabase()
    .select({ id: outings.id })
    .from(outings)
    .where(eq(outings.number, number))
  await getDatabase()
    .update(outingRecords)
    .set(changes)
    .where(inArray(outingRecords.outingId, outingIds))
}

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

test('GET /api/outings は、確定した記録の点数だけを返す', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  // #1 は6項目が埋まったまま下書きに戻し、#3 は確定したまま1項目だけを空にする。
  await changeRecord(1, { submittedAt: null })
  await changeRecord(3, { talk: null })

  const response = await app.request('/api/outings', { headers: { Cookie } })
  const { outings } = await response.json()

  expect(
    outings.map(({ number, dvss }: { number: number; dvss: object }) => [
      number,
      dvss,
    ]),
  ).toEqual([
    [10, null],
    [9, null],
    [7, null],
    [
      4,
      {
        score: 9,
        severity: 'Critical',
        vector: 'DVSS:1.0/F:H/T:H/C:L/N:H/K:H/I:N',
      },
    ],
    [3, null],
    [1, null],
  ])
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

async function signUpWithPartner() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: 'とも' },
    Cookie,
  )

  return Cookie
}

test('POST /api/outings は、タイトルだけでも作れて、#1から番号を付ける', async () => {
  const Cookie = await signUpWithPartner()
  const id = crypto.randomUUID()

  const response = await postJson(
    '/api/outings',
    { id, title: '陶芸体験' },
    Cookie,
  )

  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({ outing: { id, number: 1 } })
})

test('POST /api/outings は、送った内容をそのまま保存する', async () => {
  const Cookie = await signUpWithPartner()
  const newOuting = {
    id: crypto.randomUUID(),
    title: '海沿いの町を散歩',
    description: 'のんびり歩く',
    heldOn: '2027-01-05',
    area: '海沿いの町',
    meeting: '13:00 駅の改札',
    budgetYen: 7000,
    isGroup: true,
  }

  await postJson('/api/outings', newOuting, Cookie)

  const [savedOuting] = await getDatabase().select().from(outings)
  expect(savedOuting).toMatchObject({ ...newOuting, status: 'draft' })
})

test('同じidを同時に送っても、1件しか作らず、どちらも成功を返す', async () => {
  const Cookie = await signUpWithPartner()
  const newOuting = { id: crypto.randomUUID(), title: '陶芸体験' }

  const responses = await Promise.all([
    postJson('/api/outings', newOuting, Cookie),
    postJson('/api/outings', newOuting, Cookie),
  ])

  expect(responses.map((response) => response.status)).toEqual([201, 201])
  expect(await getDatabase().select().from(outings)).toHaveLength(1)
})

test('別々のデートを同時に作っても、番号が重ならない', async () => {
  const Cookie = await signUpWithPartner()
  const titles = ['1つ目', '2つ目', '3つ目', '4つ目', '5つ目']

  await Promise.all(
    titles.map((title) =>
      postJson('/api/outings', { id: crypto.randomUUID(), title }, Cookie),
    ),
  )

  const rows = await getDatabase()
    .select({ number: outings.number })
    .from(outings)
  expect(rows.map((row) => row.number).sort()).toEqual([1, 2, 3, 4, 5])
})

test('呼び名を登録する前は、デートを作れない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))

  const response = await postJson(
    '/api/outings',
    { id: crypto.randomUUID(), title: '陶芸体験' },
    Cookie,
  )

  expect(response.status).toBe(409)
  expect(await getDatabase().select().from(outings)).toHaveLength(0)
})

test.each([
  ['タイトルが空白だけ', { title: '  ' }],
  ['ない日付', { title: '陶芸体験', heldOn: '2027-02-30' }],
  ['マイナスの予算', { title: '陶芸体験', budgetYen: -1 }],
])('%s なら、400を返す', async (_, input) => {
  const Cookie = await signUpWithPartner()

  const response = await postJson(
    '/api/outings',
    { id: crypto.randomUUID(), ...input },
    Cookie,
  )
  const { error } = await response.json()

  expect(response.status).toBe(400)
  expect(error.code).toBe('invalid_input')
})

test('GET /api/outings/:number は、流れを順番どおりに付けて返す', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)

  const response = await app.request('/api/outings/9', { headers: { Cookie } })
  const { outing } = await response.json()
  const savedStops = await getDatabase()
    .select()
    .from(outingStops)
    .where(eq(outingStops.outingId, outing.id))
    .orderBy(outingStops.position)

  expect(response.status).toBe(200)
  expect(outing).toMatchObject({ number: 9, status: 'draft' })
  expect(outing.stops.length).toBeGreaterThan(1)
  expect(outing.stops.map((stop: { id: string }) => stop.id)).toEqual(
    savedStops.map((stop) => stop.id),
  )
})

test('ほかの人のデートは、番号が合っていても404を返す', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)

  const response = await app.request('/api/outings/9', { headers: { Cookie } })

  expect(response.status).toBe(404)
})

test.each(['999', '0', 'abc', '99999999999'])(
  'ない番号(%s)は、404を返す',
  async (number) => {
    const Cookie = await signUpWithPartner()

    const response = await app.request(`/api/outings/${number}`, {
      headers: { Cookie },
    })
    const { error } = await response.json()

    expect(response.status).toBe(404)
    expect(error.code).toBe('not_found')
  },
)

test('PATCH /api/outings/:number は、送った項目だけを直す', async () => {
  const Cookie = await signUpWithPartner()
  const newOuting = { id: crypto.randomUUID(), title: '散歩', area: '川沿い' }
  await postJson('/api/outings', newOuting, Cookie)

  const response = await sendJson(
    'PATCH',
    '/api/outings/1',
    { heldOn: '2027-01-05', area: null },
    Cookie,
  )

  const [savedOuting] = await getDatabase().select().from(outings)
  expect(response.status).toBe(200)
  expect(savedOuting).toMatchObject({
    title: '散歩',
    heldOn: '2027-01-05',
    area: null,
  })
})

test('ほかの人のデートは、直せない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)

  const response = await sendJson(
    'PATCH',
    '/api/outings/9',
    { title: '書きかえ' },
    Cookie,
  )

  const titles = await getDatabase()
    .select({ title: outings.title })
    .from(outings)
  expect(response.status).toBe(404)
  expect(titles).not.toContainEqual({ title: '書きかえ' })
})

test.each([
  ['直す項目がない', {}],
  ['タイトルを空にする', { title: ' ' }],
])('%s なら、400を返す', async (_, changes) => {
  const Cookie = await signUpWithPartner()

  const response = await sendJson('PATCH', '/api/outings/1', changes, Cookie)

  expect(response.status).toBe(400)
})

test('計画中のデートは、流れに含まれる苦手な言葉を返す。行ってきたら返さない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  const fetchDeniedWords = async () => {
    const response = await app.request('/api/outings/9', {
      headers: { Cookie },
    })
    return (await response.json()).outing.deniedWords
  }

  const beforeMerge = await fetchDeniedWords()
  await postJson(
    '/api/outings/9/merge',
    { today: '2027-01-05', heldOn: '2027-01-04' },
    Cookie,
  )

  expect(beforeMerge).toEqual([{ word: 'パクチー', places: ['タイ料理の店'] }])
  expect(await fetchDeniedWords()).toEqual([])
})

test('好きなものと、ほかの人の苦手なものは、照合に使わない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: 'とも' },
    Cookie,
  )
  await postJson(
    '/api/facts',
    { id: crypto.randomUUID(), kind: 'like', content: 'ペンギン' },
    Cookie,
  )
  await postJson(
    '/api/outings',
    { id: crypto.randomUUID(), title: '自分のデート' },
    Cookie,
  )
  await sendJson(
    'PUT',
    '/api/outings/1/stops',
    {
      stops: [
        { id: crypto.randomUUID(), place: 'ペンギンの広場', memo: 'パクチー' },
      ],
    },
    Cookie,
  )
  // ほかの人は、パクチーが苦手。
  const email = 'someone@example.com'
  await getDatabase().insert(users).values({ name: 'someone', email })
  await insertSampleData(getDatabase(), email)

  const response = await app.request('/api/outings/1', { headers: { Cookie } })

  expect((await response.json()).outing.deniedWords).toEqual([])
})
