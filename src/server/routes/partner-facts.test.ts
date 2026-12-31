import { eq } from 'drizzle-orm'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outings } from '@/db/schema/outings'
import { partnerFacts } from '@/db/schema/partner-facts'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson, sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

type Fact = {
  id: string
  kind: string
  content: string
  learnedOn: string | null
  sourceOutingNumber: number | null
}

function createFact(changes: object = {}) {
  return {
    id: crypto.randomUUID(),
    kind: 'like',
    content: '夜の図書館',
    learnedOn: '2026-12-01',
    ...changes,
  }
}

async function signUpWithPartner() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: 'とも' },
    Cookie,
  )
  return Cookie
}

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

async function insertOtherUser() {
  const email = 'someone@example.com'
  await getDatabase().insert(users).values({ name: 'someone', email })
  await insertSampleData(getDatabase(), email)
}

function addFact(fact: object, Cookie: string) {
  return postJson('/api/facts', fact, Cookie)
}

function changeFact(id: string, changes: object, Cookie: string) {
  return sendJson('PATCH', `/api/facts/${id}`, changes, Cookie)
}

function deleteFact(id: string, Cookie: string) {
  return app.request(`/api/facts/${id}`, {
    method: 'DELETE',
    headers: { Cookie },
  })
}

async function fetchFacts(Cookie: string): Promise<Fact[]> {
  const response = await app.request('/api/partners/current', {
    headers: { Cookie },
  })
  return (await response.json()).partner.facts
}

async function findFact(content: string, Cookie: string) {
  const fact = (await fetchFacts(Cookie)).find(
    (found) => found.content === content,
  )
  if (!fact) {
    throw new Error(`「${content}」がありません`)
  }
  return fact
}

function readAllFacts() {
  return getDatabase().select().from(partnerFacts).orderBy(partnerFacts.id)
}

beforeEach(deleteEverything)

test.each(['like', 'dislike', 'note', 'unknown'])(
  '%s を足すと、READMEに出る',
  async (kind) => {
    const Cookie = await signUpWithPartner()
    const fact = createFact({ kind })

    const response = await addFact(fact, Cookie)

    expect(response.status).toBe(201)
    expect(await fetchFacts(Cookie)).toEqual([
      { ...fact, sourceOutingNumber: null },
    ])
  },
)

test('日にちの新しい順に返す。日にちがない項目は最後に置く', async () => {
  const Cookie = await signUpWithPartner()
  const undated = createFact({ learnedOn: null })
  const older = createFact({ learnedOn: '2026-11-30' })
  const newer = createFact({ learnedOn: '2026-12-02' })
  const addedLater = createFact({ learnedOn: '2026-12-02' })
  for (const fact of [undated, older, newer, addedLater]) {
    await addFact(fact, Cookie)
  }

  const facts = await fetchFacts(Cookie)

  expect(facts.map(({ id }) => id)).toEqual(
    [addedLater, newer, older, undated].map(({ id }) => id),
  )
})

test('元のデートがある項目は、そのデートのいまの日にちを返し、その日にちで並べる', async () => {
  const Cookie = await signUpWithSampleData()
  await sendJson('PATCH', '/api/outings/1', { heldOn: '2026-08-03' }, Cookie)
  await sendJson('PATCH', '/api/outings/4', { heldOn: '2026-10-03' }, Cookie)
  await addFact(createFact({ learnedOn: '2026-09-03' }), Cookie)

  const facts = await fetchFacts(Cookie)

  expect(facts.slice(0, 3)).toMatchObject([
    {
      content: '星座の本を読み始めた',
      learnedOn: '2026-10-03',
      sourceOutingNumber: 4,
    },
    {
      content: '夜の図書館',
      learnedOn: '2026-09-03',
      sourceOutingNumber: null,
    },
    { content: 'ペンギン', learnedOn: '2026-08-03', sourceOutingNumber: 1 },
  ])
})

test('同じidが何度届いても、同時に届いても、1件しか増えない', async () => {
  const Cookie = await signUpWithPartner()
  const fact = createFact()

  const together = await Promise.all(
    [fact, fact, fact].map((sent) => addFact(sent, Cookie)),
  )
  const again = await addFact(fact, Cookie)

  expect([...together, again].map(({ status }) => status)).toEqual(
    Array(4).fill(201),
  )
  expect(await fetchFacts(Cookie)).toHaveLength(1)
})

test('呼び名を登録する前は、409で断る', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))

  const response = await addFact(createFact(), Cookie)

  expect(response.status).toBe(409)
  expect(await readAllFacts()).toEqual([])
})

test('「まだ知らないこと」が分かったら、種類と中身を書き直せる', async () => {
  const Cookie = await signUpWithSampleData()
  const { id } = await findFact('好きな映画', Cookie)
  const changes = {
    kind: 'like',
    content: '静かな映画',
    learnedOn: '2026-12-20',
  }

  const response = await changeFact(id, changes, Cookie)

  expect(response.status).toBe(200)
  expect(await findFact('静かな映画', Cookie)).toEqual({
    id,
    ...changes,
    sourceOutingNumber: null,
  })
})

test('送らなかったところは変えない', async () => {
  const Cookie = await signUpWithPartner()
  const fact = createFact()
  await addFact(fact, Cookie)

  await changeFact(fact.id, { content: '朝の図書館' }, Cookie)

  expect(await fetchFacts(Cookie)).toEqual([
    { ...fact, content: '朝の図書館', sourceOutingNumber: null },
  ])
})

test.each([
  ['中身と一緒', { content: '小さいペンギン' }],
  ['日にちだけ', {}],
])('元のデートがある項目に、別の日にちを持たせない(%s)', async (_, changes) => {
  const Cookie = await signUpWithSampleData()
  const fact = await findFact('ペンギン', Cookie)

  const response = await changeFact(
    fact.id,
    { ...changes, learnedOn: '2026-12-20' },
    Cookie,
  )
  const [saved] = await getDatabase()
    .select()
    .from(partnerFacts)
    .where(eq(partnerFacts.id, fact.id))

  expect(response.status).toBe(200)
  expect(saved).toMatchObject({ content: 'ペンギン', ...changes })
  expect(saved?.learnedOn).toBeNull()
})

test('消すと、その項目だけがなくなる。元のデートは残る', async () => {
  const Cookie = await signUpWithSampleData()
  const before = await fetchFacts(Cookie)
  const outingsBefore = await getDatabase().select().from(outings)
  const { id } = await findFact('ペンギン', Cookie)

  const response = await deleteFact(id, Cookie)

  expect(response.status).toBe(200)
  expect(await fetchFacts(Cookie)).toEqual(
    before.filter((fact) => fact.id !== id),
  )
  expect(await getDatabase().select().from(outings)).toEqual(outingsBefore)
})

test.each([
  ['決まった4つ以外の種類', { kind: 'topic' }],
  ['空白だけの中身', { content: '  ' }],
  ['日付ではない日にち', { learnedOn: '12/20' }],
])('%sなら400を返し、何も書き込まない', async (_, mistake) => {
  const Cookie = await signUpWithPartner()
  const fact = createFact()
  await addFact(fact, Cookie)
  const before = await readAllFacts()

  const added = await addFact(createFact(mistake), Cookie)
  const changed = await changeFact(fact.id, mistake, Cookie)

  expect([added.status, changed.status]).toEqual([400, 400])
  expect(await readAllFacts()).toEqual(before)
})

test.each([
  ['変えるところが1つもない', {}],
  ['「まだ知らないこと」に戻す', { kind: 'unknown' }],
])('%s直し方なら、400を返す', async (_, changes) => {
  const Cookie = await signUpWithPartner()
  const fact = createFact()
  await addFact(fact, Cookie)

  expect((await changeFact(fact.id, changes, Cookie)).status).toBe(400)
  expect(await fetchFacts(Cookie)).toMatchObject([fact])
})

test('ほかの人の項目は見えず、直すのも消すのも404になる', async () => {
  const Cookie = await signUpWithPartner()
  await insertOtherUser()
  const before = await readAllFacts()

  for (const { id } of before) {
    const changed = await changeFact(id, { content: '書き換え' }, Cookie)
    const deleted = await deleteFact(id, Cookie)
    expect([changed.status, deleted.status]).toEqual([404, 404])
  }

  expect(before).not.toEqual([])
  expect(await fetchFacts(Cookie)).toEqual([])
  expect(await readAllFacts()).toEqual(before)
})

test.each([
  ['ないid', crypto.randomUUID()],
  ['idの形になっていないURL', 'penguin'],
])('%sは404になる', async (_, id) => {
  const Cookie = await signUpWithPartner()

  const changed = await changeFact(id, { content: '書き換え' }, Cookie)
  const deleted = await deleteFact(id, Cookie)

  expect([changed.status, deleted.status]).toEqual([404, 404])
})
