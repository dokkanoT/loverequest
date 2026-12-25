import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { insertSampleData } from '@/db/sample-data'
import { users } from '@/db/schema/auth'
import { outingStops } from '@/db/schema/outing-stops'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { sendJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

function createStop(place: string) {
  return { id: crypto.randomUUID(), place, timeLabel: '夕方' }
}

async function signUpWithSampleData() {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  await insertSampleData(getDatabase(), OWNER_EMAIL)
  return Cookie
}

async function readPlaces(number: number, Cookie: string) {
  const response = await app.request(`/api/outings/${number}`, {
    headers: { Cookie },
  })
  const { outing } = await response.json()
  return outing.stops.map((stop: { place: string }) => stop.place)
}

beforeEach(deleteEverything)

test('PUT /api/outings/:number/stops は、流れを送った順番で丸ごと置き換える', async () => {
  const Cookie = await signUpWithSampleData()
  const [station, cafe, beach] = ['駅', 'カフェ', '砂浜'].map(createStop)

  await sendJson(
    'PUT',
    '/api/outings/9/stops',
    { stops: [station, cafe, beach] },
    Cookie,
  )
  const response = await sendJson(
    'PUT',
    '/api/outings/9/stops',
    { stops: [station, beach] },
    Cookie,
  )

  expect(response.status).toBe(200)
  expect(await readPlaces(9, Cookie)).toEqual(['駅', '砂浜'])
})

test('空の流れを送ると、そのデートの流れだけが消える', async () => {
  const Cookie = await signUpWithSampleData()
  const otherPlaces = await readPlaces(1, Cookie)

  await sendJson('PUT', '/api/outings/9/stops', { stops: [] }, Cookie)

  expect(otherPlaces.length).toBeGreaterThan(0)
  expect(await readPlaces(9, Cookie)).toEqual([])
  expect(await readPlaces(1, Cookie)).toEqual(otherPlaces)
})

test('別々の流れを同時に送っても、混ざらずにどれか1つだけが残る', async () => {
  const Cookie = await signUpWithSampleData()
  const places = ['駅', 'カフェ', '砂浜', '公園', '美術館']

  const responses = await Promise.all(
    places.map((place) =>
      sendJson(
        'PUT',
        '/api/outings/9/stops',
        { stops: [createStop(place)] },
        Cookie,
      ),
    ),
  )

  expect(responses.every((response) => response.ok)).toBe(true)
  expect(await readPlaces(9, Cookie)).toHaveLength(1)
})

test('ほかの人の流れは、置き換えられない', async () => {
  const Cookie = readCookie(await signUp(OWNER_EMAIL))
  const otherEmail = 'someone@example.com'
  await getDatabase()
    .insert(users)
    .values({ name: 'someone', email: otherEmail })
  await insertSampleData(getDatabase(), otherEmail)
  const before = await getDatabase().select().from(outingStops)

  const response = await sendJson(
    'PUT',
    '/api/outings/9/stops',
    { stops: [] },
    Cookie,
  )

  expect(response.status).toBe(404)
  expect(await getDatabase().select().from(outingStops)).toHaveLength(
    before.length,
  )
})

test('場所が空の流れがあれば、400を返し、前の流れを残す', async () => {
  const Cookie = await signUpWithSampleData()
  const before = await readPlaces(9, Cookie)

  const response = await sendJson(
    'PUT',
    '/api/outings/9/stops',
    { stops: [createStop('駅'), createStop(' ')] },
    Cookie,
  )

  expect(response.status).toBe(400)
  expect(await readPlaces(9, Cookie)).toEqual(before)
})
