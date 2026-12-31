import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { ideas } from '@/db/schema/ideas'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson, sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

// 架空のデータの番号。
const closedPlaceNumber = 2
const topicNumber = 5
const placeNumber = 8

function createIdea(changes: object = {}) {
  return {
    id: crypto.randomUUID(),
    kind: 'place',
    content: '夜の図書館',
    ...changes,
  }
}

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

function addIdea(idea: object, Cookie: string) {
  return postJson('/api/ideas', idea, Cookie)
}

function changeIdea(number: number | string, changes: object, Cookie: string) {
  return sendJson('PATCH', `/api/ideas/${number}`, changes, Cookie)
}

async function fetchIdeas(Cookie: string) {
  const response = await app.request('/api/ideas', { headers: { Cookie } })
  return (await response.json()).ideas
}

async function fetchIdea(number: number, Cookie: string) {
  const found = await fetchIdeas(Cookie)
  return found.find((idea: { number: number }) => idea.number === number)
}

function readAllIdeas() {
  return getDatabase().select().from(ideas).orderBy(ideas.id)
}

beforeEach(deleteEverything)

test('閉じたものも含めて新しい順に返す。元のデートと、入れたデートも分かる', async () => {
  const Cookie = await signUpWithSampleData()

  expect(await fetchIdeas(Cookie)).toMatchObject([
    {
      number: placeNumber,
      kind: 'place',
      content: '朝の市場',
      closedAt: null,
      sourceOuting: null,
      usedOuting: null,
    },
    {
      number: topicNumber,
      kind: 'topic',
      closedAt: null,
      sourceOuting: { number: 4, title: 'プラネタリウムと夜ごはん' },
      usedOuting: null,
    },
    {
      number: closedPlaceNumber,
      kind: 'place',
      closedAt: expect.any(String),
      sourceOuting: { number: 1, title: '水族館でペンギンを見る' },
      usedOuting: {
        number: 4,
        title: 'プラネタリウムと夜ごはん',
        status: 'merged',
      },
    },
  ])
})

test.each(['place', 'topic'])(
  '%s を足すと、デートと共通の次の番号が付く',
  async (kind) => {
    const Cookie = await signUpWithSampleData()
    const idea = createIdea({ kind })

    const response = await addIdea(idea, Cookie)
    const outing = await postJson(
      '/api/outings',
      { id: crypto.randomUUID(), title: '次のデート' },
      Cookie,
    )

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ idea: { id: idea.id, number: 11 } })
    expect(await fetchIdea(11, Cookie)).toEqual({
      ...idea,
      number: 11,
      closedAt: null,
      sourceOuting: null,
      usedOuting: null,
    })
    expect((await outing.json()).outing.number).toBe(12)
  },
)

test('同じidが同時に届いても1件だけで、同じ番号を返す', async () => {
  const Cookie = await signUpWithSampleData()
  const before = await readAllIdeas()
  const idea = createIdea()

  const responses = await Promise.all(
    [idea, idea, idea].map((sent) => addIdea(sent, Cookie)),
  )
  const bodies = await Promise.all(responses.map((sent) => sent.json()))

  expect(responses.map(({ status }) => status)).toEqual([201, 201, 201])
  expect(bodies).toEqual(Array(3).fill({ idea: { id: idea.id, number: 11 } }))
  expect(await readAllIdeas()).toHaveLength(before.length + 1)
})

test('呼び名を登録する前は、409で断る', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))

  expect((await addIdea(createIdea(), Cookie)).status).toBe(409)
  expect(await fetchIdeas(Cookie)).toEqual([])
})

test('中身だけを直せる。閉じているかどうかは変わらない', async () => {
  const Cookie = await signUpWithSampleData()

  for (const number of [placeNumber, closedPlaceNumber]) {
    const before = await fetchIdea(number, Cookie)
    const response = await changeIdea(number, { content: '夕方の市場' }, Cookie)

    expect(response.status).toBe(200)
    expect(await fetchIdea(number, Cookie)).toEqual({
      ...before,
      content: '夕方の市場',
    })
  }
})

test('閉じて、開き直せる。2回閉じても、最初に閉じた日時を残す', async () => {
  const Cookie = await signUpWithSampleData()
  const before = await fetchIdea(topicNumber, Cookie)

  await changeIdea(topicNumber, { isClosed: true }, Cookie)
  const closed = await fetchIdea(topicNumber, Cookie)
  const again = await changeIdea(topicNumber, { isClosed: true }, Cookie)

  expect(closed).toEqual({ ...before, closedAt: expect.any(String) })
  expect(again.status).toBe(200)
  expect(await fetchIdea(topicNumber, Cookie)).toEqual(closed)

  await changeIdea(topicNumber, { isClosed: false }, Cookie)

  expect(await fetchIdea(topicNumber, Cookie)).toEqual(before)
})

test.each([
  ['決まった2つ以外の種類', { kind: 'note' }],
  ['空白だけの中身', { content: '  ' }],
])('%sで足すと400を返し、何も書き込まない', async (_, mistake) => {
  const Cookie = await signUpWithSampleData()
  const before = await readAllIdeas()

  expect((await addIdea(createIdea(mistake), Cookie)).status).toBe(400)
  expect(await readAllIdeas()).toEqual(before)
})

test.each([
  ['空白だけの中身', { content: '  ' }],
  ['変えるところが1つもない', {}],
  // 種類は変えられない。読み飛ばして成功にすると、変わったと思わせてしまう。
  ['種類だけ', { kind: 'topic' }],
])('%s直し方なら、400を返す', async (_, changes) => {
  const Cookie = await signUpWithSampleData()
  const before = await readAllIdeas()

  expect((await changeIdea(placeNumber, changes, Cookie)).status).toBe(400)
  expect(await readAllIdeas()).toEqual(before)
})

test('ほかの人のIssueは見えず、直すと404になる', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)
  const before = await readAllIdeas()

  const response = await changeIdea(placeNumber, { isClosed: true }, Cookie)

  expect(response.status).toBe(404)
  expect(await fetchIdeas(Cookie)).toEqual([])
  expect(await readAllIdeas()).toEqual(before)
})

test.each([
  ['デートの番号', 9],
  ['ない番号', 99],
  ['番号ではないURL', 'market'],
])('%sは404になる', async (_, number) => {
  const Cookie = await signUpWithSampleData()

  const response = await changeIdea(number, { isClosed: true }, Cookie)

  expect(response.status).toBe(404)
})
