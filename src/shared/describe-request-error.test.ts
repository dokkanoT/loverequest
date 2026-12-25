import { Hono } from 'hono'
import { hc, parseResponse } from 'hono/client'
import { expect, test } from 'vitest'
import { describeRequestError } from '@/shared/describe-request-error'

async function catchError(fetchResponse: () => Promise<Response>) {
  const app = new Hono().get('/', (c) => c.json({}))
  const client = hc<typeof app>('http://localhost', { fetch: fetchResponse })
  return parseResponse(client.index.$get()).catch((error) => error)
}

test('APIが返した理由を、そのまま伝える', async () => {
  const body = { error: { code: 'partner_required', message: '先に登録を' } }
  const error = await catchError(async () =>
    Response.json(body, { status: 409 }),
  )

  expect(describeRequestError(error)).toBe('先に登録を')
})

test('理由が読めなくても、次にすることを伝える', async () => {
  const error = await catchError(
    async () => new Response('Bad Gateway', { status: 502 }),
  )

  expect(describeRequestError(error)).toContain('時間をおいて')
})

test('つながらないときは、電波を確かめるように伝える', async () => {
  const error = await catchError(async () => {
    throw new TypeError('Failed to fetch')
  })

  expect(describeRequestError(error)).toContain('電波')
})
