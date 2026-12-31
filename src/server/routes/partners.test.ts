import { beforeEach, expect, test } from 'vitest'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { postJson } from '@/testing/send-json'
import { testVariables } from '@/testing/variables'

async function readCurrentPartner(Cookie: string) {
  const response = await app.request('/api/partners/current', {
    headers: { Cookie },
  })
  return (await response.json()).partner
}

beforeEach(deleteEverything)

test('登録するまではnull、登録したら呼び名を返す', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))
  const partner = { id: crypto.randomUUID(), nickname: 'とも' }

  expect(await readCurrentPartner(Cookie)).toBeNull()

  const response = await postJson('/api/partners', partner, Cookie)

  expect(response.status).toBe(201)
  expect(await readCurrentPartner(Cookie)).toEqual({ ...partner, facts: [] })
})

test('同じidの2回目は成功を返し、別のidなら断る', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))
  const partner = { id: crypto.randomUUID(), nickname: 'とも' }
  await postJson('/api/partners', partner, Cookie)

  const sameId = await postJson('/api/partners', partner, Cookie)
  const otherId = await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: 'べつの人' },
    Cookie,
  )

  expect(sameId.status).toBe(201)
  expect(otherId.status).toBe(409)
  expect(await readCurrentPartner(Cookie)).toEqual({ ...partner, facts: [] })
})

test('呼び名が空白だけなら、400を返す', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))

  const response = await postJson(
    '/api/partners',
    { id: crypto.randomUUID(), nickname: '  ' },
    Cookie,
  )

  expect(response.status).toBe(400)
})
