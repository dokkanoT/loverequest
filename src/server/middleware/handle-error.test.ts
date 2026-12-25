import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { afterEach, expect, test, vi } from 'vitest'
import { getDatabase } from '@/db/client'
import { handleError } from '@/server/middleware/handle-error'

afterEach(() => {
  vi.restoreAllMocks()
})

test('DBのエラーは、中身をログにも画面にも出さず、番号と場所だけを残す', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const app = new Hono().get('/', async (c) => {
    await getDatabase().execute(sql`SELECT ${'himitsu'}::integer`)
    return c.json({})
  })
  app.onError(handleError)

  const response = await app.request('/')
  const logged = log.mock.calls.flat().join('\n')

  expect(response.status).toBe(500)
  expect(await response.text()).not.toContain('himitsu')
  expect(logged).toContain('22P02')
  expect(logged).toContain('handle-error.test.ts')
  expect(logged).not.toContain('himitsu')
})

test('送る側の間違いは、500にせず、ログにも残さない', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const app = new Hono().get('/', () => {
    throw new HTTPException(400, { message: 'himitsu' })
  })
  app.onError(handleError)

  const response = await app.request('/')

  expect(response.status).toBe(400)
  expect(await response.text()).not.toContain('himitsu')
  expect(log).not.toHaveBeenCalled()
})
