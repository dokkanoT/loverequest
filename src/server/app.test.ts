import { expect, test } from 'vitest'
import { app } from '@/server/app'

test('ないパスには、決まった形のエラーを404で返す', async () => {
  const response = await app.request('/api/unknown')

  expect(response.status).toBe(404)
  expect(await response.json()).toEqual({
    error: { code: 'not_found', message: '見つかりませんでした' },
  })
})
