import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outingChecks } from '@/db/schema/outing-checks'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson, sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

// 架空のデータの番号。やることは #9 にだけある。
const draftNumber = 9
const otherDraftNumber = 10
const mergedNumber = 7
const closedNumber = 6

const openCarryover = '人が多い場所では、先に座れる店を探しておく'
const completedCarryover = '閉館の時間を調べておく'
const todo = '帰りの電車を調べる'

type Check = {
  id: string
  kind: string
  content: string
  completedAt: string | null
  sourceOutingNumber: number | null
}

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

function addTodo(changes: object, Cookie: string) {
  return postJson(
    '/api/checks',
    {
      id: crypto.randomUUID(),
      outingNumber: draftNumber,
      content: '店を予約する',
      ...changes,
    },
    Cookie,
  )
}

function changeCheck(id: string, changes: object, Cookie: string) {
  return sendJson('PATCH', `/api/checks/${id}`, changes, Cookie)
}

function deleteCheck(id: string, Cookie: string) {
  return app.request(`/api/checks/${id}`, {
    method: 'DELETE',
    headers: { Cookie },
  })
}

async function fetchChecks(number: number, Cookie: string): Promise<Check[]> {
  const response = await app.request(`/api/outings/${number}`, {
    headers: { Cookie },
  })
  return (await response.json()).outing.checks
}

async function fetchContents(number: number, Cookie: string) {
  return (await fetchChecks(number, Cookie)).map(({ content }) => content)
}

function readAllChecks() {
  return getDatabase().select().from(outingChecks).orderBy(outingChecks.id)
}

async function findCheck(content: string) {
  const check = (await readAllChecks()).find(
    (found) => found.content === content,
  )
  if (!check) {
    throw new Error(`「${content}」がありません`)
  }
  return check
}

beforeEach(deleteEverything)

test('終わっていない対策は計画中のデート全部に、やることはそのデートだけに出る', async () => {
  const Cookie = await signUpWithSampleData()

  expect(await fetchChecks(draftNumber, Cookie)).toEqual([
    {
      id: expect.any(String),
      kind: 'carryover',
      content: openCarryover,
      completedAt: null,
      sourceOutingNumber: 3,
    },
    {
      id: expect.any(String),
      kind: 'todo',
      content: todo,
      completedAt: null,
      sourceOutingNumber: null,
    },
  ])
  expect(await fetchContents(otherDraftNumber, Cookie)).toEqual([openCarryover])
})

test('行ってきたデートと中止したデートには、対策を出さない。やることは残る', async () => {
  const Cookie = await signUpWithSampleData()
  await postJson(
    `/api/outings/${draftNumber}/merge`,
    { today: '2027-01-05', heldOn: '2027-01-04' },
    Cookie,
  )

  expect(await fetchContents(draftNumber, Cookie)).toEqual([todo])
  expect(await fetchContents(mergedNumber, Cookie)).toEqual([])
  expect(await fetchContents(closedNumber, Cookie)).toEqual([])
})

test('記録に「次の対策」を残すと、計画中のデート全部に出る', async () => {
  const Cookie = await signUpWithSampleData()
  const content = '歩きやすい道を選ぶ'

  await postJson(
    `/api/outings/${mergedNumber}/commits`,
    { id: crypto.randomUUID(), kind: 'carryover', content },
    Cookie,
  )

  for (const number of [draftNumber, otherDraftNumber]) {
    expect(await fetchChecks(number, Cookie)).toContainEqual(
      expect.objectContaining({ content, sourceOutingNumber: mergedNumber }),
    )
  }
})

test('やることを足すと、前後の空白を除いて、そのデートだけに出る', async () => {
  const Cookie = await signUpWithSampleData()

  const response = await addTodo({ content: ' 店を予約する ' }, Cookie)

  expect(response.status).toBe(201)
  expect(await fetchContents(draftNumber, Cookie)).toEqual([
    openCarryover,
    todo,
    '店を予約する',
  ])
  expect(await fetchContents(otherDraftNumber, Cookie)).toEqual([openCarryover])
})

test('同じidが同時に届いても1件だけ。2回目も成功にする', async () => {
  const Cookie = await signUpWithSampleData()
  const id = crypto.randomUUID()
  const send = () => addTodo({ id }, Cookie)

  const responses = await Promise.all([send(), send(), send()])

  expect(responses.map(({ status }) => status)).toEqual([201, 201, 201])
  expect(await fetchChecks(draftNumber, Cookie)).toHaveLength(3)
})

test('対策を終わらせると全部のデートから消え、元に戻すとまた出る', async () => {
  const Cookie = await signUpWithSampleData()
  const { id } = await findCheck(openCarryover)

  const completed = await changeCheck(id, { isCompleted: true }, Cookie)
  const afterCompletion = await Promise.all([
    fetchContents(draftNumber, Cookie),
    fetchContents(otherDraftNumber, Cookie),
  ])
  const undone = await changeCheck(id, { isCompleted: false }, Cookie)

  expect([completed.status, undone.status]).toEqual([200, 200])
  expect(afterCompletion).toEqual([[todo], []])
  expect(await fetchContents(otherDraftNumber, Cookie)).toEqual([openCarryover])
})

test('やることは、終わっても残る。中身を直しても、終わった日時は変わらない', async () => {
  const Cookie = await signUpWithSampleData()
  const { id } = await findCheck(todo)
  await changeCheck(id, { isCompleted: true }, Cookie)
  const { completedAt } = await findCheck(todo)

  await changeCheck(id, { isCompleted: true }, Cookie)
  await changeCheck(id, { content: '終電を調べる' }, Cookie)

  expect(completedAt).not.toBeNull()
  expect(await fetchChecks(draftNumber, Cookie)).toContainEqual(
    expect.objectContaining({
      id,
      content: '終電を調べる',
      completedAt: completedAt?.toISOString(),
    }),
  )
})

test('消すと一覧からなくなり、ほかの項目は残る', async () => {
  const Cookie = await signUpWithSampleData()
  const { id } = await findCheck(todo)

  const response = await deleteCheck(id, Cookie)

  expect(response.status).toBe(200)
  expect((await readAllChecks()).map(({ content }) => content).sort()).toEqual(
    [openCarryover, completedCarryover].sort(),
  )
})

test.each([
  ['中身が空白だけ', { content: ' ' }],
  ['idがUUIDではない', { id: '1' }],
  ['デートの番号がない', { outingNumber: undefined }],
])('%sなら、足さずに400を返す', async (_, changes) => {
  const Cookie = await signUpWithSampleData()

  const response = await addTodo(changes, Cookie)

  expect(response.status).toBe(400)
  expect(await readAllChecks()).toHaveLength(3)
})

test.each([
  ['何も変えない', {}],
  ['中身が空白だけ', { content: ' ' }],
])('%sなら、直さずに400を返す', async (_, changes) => {
  const Cookie = await signUpWithSampleData()
  const { id } = await findCheck(todo)

  expect((await changeCheck(id, changes, Cookie)).status).toBe(400)
})

test('ないデートと、ないidは404', async () => {
  const Cookie = await signUpWithSampleData()
  const id = crypto.randomUUID()

  const responses = await Promise.all([
    addTodo({ outingNumber: 99 }, Cookie),
    changeCheck(id, { isCompleted: true }, Cookie),
    deleteCheck(id, Cookie),
    deleteCheck('1', Cookie),
  ])

  expect(responses.map(({ status }) => status)).toEqual([404, 404, 404, 404])
})

test('ほかの人のデートには足せず、ほかの人のChecksは見ることも変えることもできない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: 'とも' },
    Cookie,
  )
  // 自分のデートは #1 だけ。ほかの番号とChecksは、全部ほかの人のもの。
  await postJson(
    '/api/outings',
    { id: crypto.randomUUID(), title: '自分のデート' },
    Cookie,
  )
  const email = 'someone@example.com'
  await getDatabase().insert(users).values({ name: 'someone', email })
  await insertSampleData(getDatabase(), email)
  const { id } = await findCheck(openCarryover)
  const before = await readAllChecks()

  const responses = await Promise.all([
    addTodo({}, Cookie),
    changeCheck(id, { isCompleted: true }, Cookie),
    deleteCheck(id, Cookie),
  ])

  expect(responses.map(({ status }) => status)).toEqual([404, 404, 404])
  expect(await fetchChecks(1, Cookie)).toEqual([])
  expect(await readAllChecks()).toEqual(before)
})
