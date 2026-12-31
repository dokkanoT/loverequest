import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { ideas } from '@/db/schema/ideas'
import { outingStops } from '@/db/schema/outing-stops'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson, sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

// 架空のデータの番号。#9 の流れは2行、#10 の流れはまだない。
const draftNumber = 9
const emptyDraftNumber = 10
const mergedNumber = 7
const closedNumber = 6
const placeNumber = 8
const topicNumber = 5

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

function addIdea(
  outingNumber: number,
  Cookie: string,
  { ideaNumber = placeNumber, stopId = crypto.randomUUID() } = {},
) {
  return postJson(
    `/api/outings/${outingNumber}/ideas`,
    { ideaNumber, stopId },
    Cookie,
  )
}

function mergeOuting(outingNumber: number, Cookie: string) {
  return postJson(
    `/api/outings/${outingNumber}/merge`,
    { today: '2027-01-05', heldOn: '2027-01-04' },
    Cookie,
  )
}

async function fetchStops(outingNumber: number, Cookie: string) {
  const response = await app.request(`/api/outings/${outingNumber}`, {
    headers: { Cookie },
  })
  return (await response.json()).outing.stops
}

async function fetchIdea(ideaNumber: number, Cookie: string) {
  const response = await app.request('/api/ideas', { headers: { Cookie } })
  const { ideas: found } = await response.json()
  return found.find((idea: { number: number }) => idea.number === ideaNumber)
}

async function readEverything() {
  const database = getDatabase()
  return {
    stops: await database.select().from(outingStops).orderBy(outingStops.id),
    ideas: await database.select().from(ideas).orderBy(ideas.id),
  }
}

beforeEach(deleteEverything)

test('流れの最後に場所として足し、どのデートに入れたかを残す。まだ閉じない', async () => {
  const Cookie = await signUpWithSampleData()
  const stopId = crypto.randomUUID()
  const before = await fetchStops(draftNumber, Cookie)

  const response = await addIdea(draftNumber, Cookie, { stopId })

  expect(response.status).toBe(200)
  expect(await fetchStops(draftNumber, Cookie)).toEqual([
    ...before,
    {
      id: stopId,
      timeLabel: null,
      place: '朝の市場',
      activity: null,
      memo: null,
    },
  ])
  expect(await fetchIdea(placeNumber, Cookie)).toMatchObject({
    closedAt: null,
    usedOuting: {
      number: draftNumber,
      title: '海沿いの町を散歩',
      status: 'draft',
    },
  })
})

test('流れがまだないデートにも足せる', async () => {
  const Cookie = await signUpWithSampleData()

  await addIdea(emptyDraftNumber, Cookie)

  expect(await fetchStops(emptyDraftNumber, Cookie)).toMatchObject([
    { place: '朝の市場' },
  ])
})

test('同じものが同時に届いても1行だけ。Mergeしたあとの送り直しも成功にする', async () => {
  const Cookie = await signUpWithSampleData()
  const stopId = crypto.randomUUID()
  const send = () => addIdea(emptyDraftNumber, Cookie, { stopId })

  const together = await Promise.all([send(), send(), send()])
  await mergeOuting(emptyDraftNumber, Cookie)
  const afterMerge = await send()

  expect([...together, afterMerge].map(({ status }) => status)).toEqual(
    Array(4).fill(200),
  )
  expect(await fetchStops(emptyDraftNumber, Cookie)).toHaveLength(1)
})

test('Mergeすると、入れた場所が閉じる。ほかのIssueは変わらない', async () => {
  const Cookie = await signUpWithSampleData()
  await addIdea(emptyDraftNumber, Cookie)
  const topic = await fetchIdea(topicNumber, Cookie)
  // 入れたのとは別のデートに、同じ名前の場所があっても閉じない。
  await sendJson(
    'PUT',
    `/api/outings/${draftNumber}/stops`,
    { stops: [{ id: crypto.randomUUID(), place: '朝の市場' }] },
    Cookie,
  )

  await mergeOuting(draftNumber, Cookie)
  const afterOtherMerge = await fetchIdea(placeNumber, Cookie)
  await mergeOuting(emptyDraftNumber, Cookie)

  expect(afterOtherMerge.closedAt).toBeNull()
  expect((await fetchIdea(placeNumber, Cookie)).closedAt).not.toBeNull()
  expect(await fetchIdea(topicNumber, Cookie)).toEqual(topic)
})

test.each([
  ['くわしく書き直した', '駅前の朝の市場', true],
  ['ほかの場所に変えた', '夕方の広場', false],
])('流れの場所を%sあとのMerge', async (_, place, isClosed) => {
  const Cookie = await signUpWithSampleData()
  const stopId = crypto.randomUUID()
  await addIdea(emptyDraftNumber, Cookie, { stopId })
  await sendJson(
    'PUT',
    `/api/outings/${emptyDraftNumber}/stops`,
    { stops: [{ id: stopId, place }] },
    Cookie,
  )

  await mergeOuting(emptyDraftNumber, Cookie)

  const idea = await fetchIdea(placeNumber, Cookie)
  expect(idea.closedAt !== null).toBe(isClosed)
})

test('間違えてMergeしてもReopenで開き直り、流れから外してMergeすれば閉じない', async () => {
  const Cookie = await signUpWithSampleData()
  await addIdea(emptyDraftNumber, Cookie)
  // #2 は、行ってきた #4 で閉じている。ほかのデートのIssueは変わらない。
  const otherIdea = await fetchIdea(2, Cookie)
  await mergeOuting(emptyDraftNumber, Cookie)

  await postJson(`/api/outings/${emptyDraftNumber}/reopen`, {}, Cookie)
  const afterReopen = await fetchIdea(placeNumber, Cookie)
  await sendJson(
    'PUT',
    `/api/outings/${emptyDraftNumber}/stops`,
    { stops: [] },
    Cookie,
  )
  await mergeOuting(emptyDraftNumber, Cookie)

  expect(afterReopen.closedAt).toBeNull()
  expect((await fetchIdea(placeNumber, Cookie)).closedAt).toBeNull()
  expect(await fetchIdea(2, Cookie)).toEqual(otherIdea)
})

test('中止したデートをReopenしても、自分で閉じた場所は閉じたまま', async () => {
  const Cookie = await signUpWithSampleData()
  await addIdea(emptyDraftNumber, Cookie)
  await sendJson(
    'PATCH',
    `/api/ideas/${placeNumber}`,
    { isClosed: true },
    Cookie,
  )
  await postJson(`/api/outings/${emptyDraftNumber}/close`, {}, Cookie)

  await postJson(`/api/outings/${emptyDraftNumber}/reopen`, {}, Cookie)

  expect((await fetchIdea(placeNumber, Cookie)).closedAt).not.toBeNull()
})

test('先に自分で閉じていたら、Mergeしても閉じた日時を変えない', async () => {
  const Cookie = await signUpWithSampleData()
  await addIdea(emptyDraftNumber, Cookie)
  await sendJson(
    'PATCH',
    `/api/ideas/${placeNumber}`,
    { isClosed: true },
    Cookie,
  )
  const before = await fetchIdea(placeNumber, Cookie)

  await mergeOuting(emptyDraftNumber, Cookie)

  expect((await fetchIdea(placeNumber, Cookie)).closedAt).toBe(before.closedAt)
})

test('入れたデートが中止になっても閉じず、別のデートに入れ直せる', async () => {
  const Cookie = await signUpWithSampleData()
  await addIdea(emptyDraftNumber, Cookie)
  await postJson(`/api/outings/${emptyDraftNumber}/close`, {}, Cookie)
  const afterClose = await fetchIdea(placeNumber, Cookie)

  const response = await addIdea(draftNumber, Cookie)

  expect(afterClose.closedAt).toBeNull()
  expect(response.status).toBe(200)
  expect(await fetchIdea(placeNumber, Cookie)).toMatchObject({
    usedOuting: { number: draftNumber },
  })
})

test.each([
  ['行ってきたデート', mergedNumber, placeNumber, 409, 'draft_required'],
  ['中止したデート', closedNumber, placeNumber, 409, 'draft_required'],
  ['話したいこと', draftNumber, topicNumber, 409, 'place_required'],
  ['ないデート', 99, placeNumber, 404, 'not_found'],
  ['ないIssue', draftNumber, 99, 404, 'not_found'],
])(
  '%sなら断り、何も書き込まない',
  async (_, outingNumber, ideaNumber, status, code) => {
    const Cookie = await signUpWithSampleData()
    const before = await readEverything()

    const response = await addIdea(outingNumber, Cookie, { ideaNumber })

    expect(response.status).toBe(status)
    expect((await response.json()).error.code).toBe(code)
    expect(await readEverything()).toEqual(before)
  },
)

test('ほかの人のデートには入れられず、ほかの人のIssueも入れられない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: 'とも' },
    Cookie,
  )
  // 自分のデートは #1、自分のIssueは #2 だけ。ほかの番号は、ほかの人のもの。
  await postJson(
    '/api/outings',
    { id: crypto.randomUUID(), title: '自分のデート' },
    Cookie,
  )
  await postJson(
    '/api/ideas',
    { id: crypto.randomUUID(), kind: 'place', content: '自分の場所' },
    Cookie,
  )
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)
  const before = await readEverything()

  const toOtherOuting = await addIdea(draftNumber, Cookie, { ideaNumber: 2 })
  const otherIdea = await addIdea(1, Cookie, { ideaNumber: placeNumber })

  expect([toOtherOuting.status, otherIdea.status]).toEqual([404, 404])
  expect(await readEverything()).toEqual(before)
})
