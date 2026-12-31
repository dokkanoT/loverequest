import { eq } from 'drizzle-orm'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { ideas } from '@/db/schema/ideas'
import { outingChecks } from '@/db/schema/outing-checks'
import { outings } from '@/db/schema/outings'
import { partnerFacts } from '@/db/schema/partner-facts'
import { partners } from '@/db/schema/partners'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

// 架空のデータの番号。#7 には、1行メモがまだない。
const mergedNumber = 7
const draftNumber = 9
const closedNumber = 6

function createMemo(kind: string, content = '夜の図書館') {
  return { id: crypto.randomUUID(), kind, content }
}

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

function addMemo(number: number, memo: object, Cookie: string) {
  return postJson(`/api/outings/${number}/commits`, memo, Cookie)
}

async function fetchMemos(number: number, Cookie: string) {
  const response = await app.request(`/api/outings/${number}`, {
    headers: { Cookie },
  })
  const { outing } = await response.json()
  return outing.memos.map(
    ({ id, kind, content }: { id: string; kind: string; content: string }) => ({
      id,
      kind,
      content,
    }),
  )
}

async function readOuting(number: number) {
  const [outing] = await getDatabase()
    .select()
    .from(outings)
    .where(eq(outings.number, number))
  return outing
}

// 1行メモで変わり得るもの全部。どこにも余分に書いていないことを確かめる。
async function readEverything() {
  const database = getDatabase()
  return {
    facts: await database.select().from(partnerFacts).orderBy(partnerFacts.id),
    ideas: await database.select().from(ideas).orderBy(ideas.id),
    checks: await database.select().from(outingChecks).orderBy(outingChecks.id),
    partners: await database.select().from(partners),
  }
}

beforeEach(deleteEverything)

test.each(['like', 'dislike', 'note'])(
  '%s は、相手の項目に入る。元のデートも残る',
  async (kind) => {
    const Cookie = await signUpWithSampleData()
    const memo = createMemo(kind)
    const outing = await readOuting(mergedNumber)
    const before = await readEverything()

    const response = await addMemo(mergedNumber, memo, Cookie)
    const { facts, ...others } = await readEverything()

    expect(response.status).toBe(200)
    expect(facts).toHaveLength(before.facts.length + 1)
    expect(facts.find((fact) => fact.id === memo.id)).toMatchObject({
      ...memo,
      partnerId: outing?.partnerId,
      sourceOutingId: outing?.id,
    })
    expect({ facts: before.facts, ...others }).toEqual(before)
  },
)

test.each(['topic', 'place'])(
  '%s は、次の番号が付いたアイデアになる。元のデートも残る',
  async (kind) => {
    const Cookie = await signUpWithSampleData()
    const memo = createMemo(kind)
    const outing = await readOuting(mergedNumber)
    const before = await readEverything()

    const response = await addMemo(mergedNumber, memo, Cookie)
    const after = await readEverything()

    expect(response.status).toBe(200)
    expect(after.ideas).toHaveLength(before.ideas.length + 1)
    expect(after.ideas.find((idea) => idea.id === memo.id)).toMatchObject({
      ...memo,
      number: 11,
      partnerId: outing?.partnerId,
      sourceOutingId: outing?.id,
      usedOutingId: null,
      closedAt: null,
    })
    expect(after.partners[0]?.nextNumber).toBe(12)
    expect(after.facts).toEqual(before.facts)
    expect(after.checks).toEqual(before.checks)
  },
)

test('carryover は、まだ終わっていない対策になる。元のデートも残る', async () => {
  const Cookie = await signUpWithSampleData()
  const memo = createMemo('carryover')
  const outing = await readOuting(mergedNumber)
  const before = await readEverything()

  const response = await addMemo(mergedNumber, memo, Cookie)
  const { checks, ...others } = await readEverything()

  expect(response.status).toBe(200)
  expect(checks).toHaveLength(before.checks.length + 1)
  expect(checks.find((check) => check.id === memo.id)).toMatchObject({
    ...memo,
    partnerId: outing?.partnerId,
    outingId: null,
    sourceOutingId: outing?.id,
    completedAt: null,
  })
  expect({ checks: before.checks, ...others }).toEqual(before)
})

test('そのデートの1行メモだけを、種類が違っても書いた順に返す', async () => {
  const Cookie = await signUpWithSampleData()
  const memos = ['carryover', 'like', 'place', 'note'].map((kind) =>
    createMemo(kind),
  )

  for (const memo of memos) {
    await addMemo(mergedNumber, memo, Cookie)
  }
  await addMemo(draftNumber, createMemo('like'), Cookie)

  expect(await fetchMemos(mergedNumber, Cookie)).toEqual(memos)
})

test.each(['like', 'place', 'carryover'])(
  '同じidの %s が2回届いても、1件しか増えない。中止したあとの送り直しも成功にする',
  async (kind) => {
    const Cookie = await signUpWithSampleData()
    const memo = createMemo(kind)
    await addMemo(draftNumber, memo, Cookie)
    const before = await readEverything()

    const again = await addMemo(draftNumber, memo, Cookie)
    const closed = await postJson(
      `/api/outings/${draftNumber}/close`,
      {},
      Cookie,
    )
    const afterClose = await addMemo(draftNumber, memo, Cookie)

    expect(closed.status).toBe(200)
    expect([again.status, afterClose.status]).toEqual([200, 200])
    expect(await readEverything()).toEqual(before)
  },
)

test('同じ1行メモが同時に届いても1件だけ。別々のアイデアの番号は重ならない', async () => {
  const Cookie = await signUpWithSampleData()
  const memo = createMemo('place')
  const others = Array.from({ length: 4 }, () => createMemo('topic'))

  const responses = await Promise.all(
    [memo, memo, memo, ...others].map((sent) =>
      addMemo(mergedNumber, sent, Cookie),
    ),
  )
  const { ideas: allIdeas, partners: allPartners } = await readEverything()

  expect(responses.map((response) => response.status)).toEqual(
    Array(7).fill(200),
  )
  expect(await fetchMemos(mergedNumber, Cookie)).toHaveLength(5)
  expect(new Set(allIdeas.map((idea) => idea.number)).size).toBe(
    allIdeas.length,
  )
  expect(allPartners[0]?.nextNumber).toBe(16)
})

test('中止したデートにも足せる', async () => {
  const Cookie = await signUpWithSampleData()
  const before = await readEverything()
  const memo = createMemo('like')

  const response = await addMemo(closedNumber, memo, Cookie)
  const { facts, ...others } = await readEverything()

  expect(response.status).toBe(200)
  expect(await fetchMemos(closedNumber, Cookie)).toEqual([memo])
  expect(facts).toHaveLength(before.facts.length + 1)
  expect({ facts: before.facts, ...others }).toEqual(before)
})

test.each([
  ['決まった6つ以外の種類', { kind: 'unknown' }],
  ['空白だけの内容', { content: '  ' }],
])('%sなら400を返し、何も書き込まない', async (_, mistake) => {
  const Cookie = await signUpWithSampleData()
  const before = await readEverything()

  const response = await addMemo(
    mergedNumber,
    { ...createMemo('like'), ...mistake },
    Cookie,
  )

  expect(response.status).toBe(400)
  expect(await readEverything()).toEqual(before)
})

test.each([
  ['自分の相手がまだいない', false],
  ['自分の相手がいる', true],
])('ほかの人のデートには足せない(%sとき)', async (_, hasPartner) => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  if (hasPartner) {
    await postJson(
      '/api/partners',
      { id: crypto.randomUUID(), nickname: 'とも' },
      Cookie,
    )
  }
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)
  const before = await readEverything()

  for (const kind of ['like', 'place', 'carryover']) {
    const response = await addMemo(mergedNumber, createMemo(kind), Cookie)
    expect(response.status).toBe(404)
  }

  expect(await readEverything()).toEqual(before)
})
