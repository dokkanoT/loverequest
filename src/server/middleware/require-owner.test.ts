import { Hono } from 'hono'
import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { sessions, users } from '@/db/schema/auth'
import { requireOwner } from '@/server/middleware/require-owner'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { testVariables } from '@/testing/variables'

const millisecondsPerDay = 24 * 60 * 60 * 1000

const protectedApp = new Hono()
  .use(requireOwner)
  .get('/', (c) => c.json({ userId: c.get('userId') }))

beforeEach(deleteEverything)

test('ログインしていなければ、決まった形のエラーを401で返す', async () => {
  const response = await protectedApp.request('/')

  expect(response.status).toBe(401)
  expect(await response.json()).toEqual({
    error: { code: 'unauthorized', message: 'ログインしてください' },
  })
})

test('ログインしていれば、userIdを渡す', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))
  const [owner] = await getDatabase().select().from(users)

  const response = await protectedApp.request('/', { headers: { Cookie } })

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ userId: owner?.id })
})

test('前に使ってから1日以上たっていれば、Cookieの期限も延ばす', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))
  const expiresAt = new Date(Date.now() + 28 * millisecondsPerDay)
  await getDatabase().update(sessions).set({ expiresAt })

  const response = await protectedApp.request('/', { headers: { Cookie } })

  expect(response.headers.get('Set-Cookie')).toContain('Max-Age=2592000')
})

test('期限が切れていれば、401を返す', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))
  const expiresAt = new Date(Date.now() - millisecondsPerDay)
  await getDatabase().update(sessions).set({ expiresAt })

  const response = await protectedApp.request('/', { headers: { Cookie } })

  expect(response.status).toBe(401)
})
