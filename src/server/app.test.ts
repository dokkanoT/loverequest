import { beforeEach, expect, test } from 'vitest'
import { app } from '@/server/app'
import { deleteEverything } from '@/testing/delete-everything'
import { readCookie, signUp } from '@/testing/owner'
import { testVariables } from '@/testing/variables'

beforeEach(deleteEverything)

test('ないパスには、決まった形のエラーを404で返す', async () => {
  const Cookie = readCookie(await signUp(testVariables.OWNER_EMAIL))

  const response = await app.request('/api/unknown', { headers: { Cookie } })

  expect(response.status).toBe(404)
  expect(await response.json()).toEqual({
    error: { code: 'not_found', message: '見つかりませんでした' },
  })
})

test('ログインしていなければ、ないパスにも401を返す', async () => {
  const response = await app.request('/api/unknown')

  expect(response.status).toBe(401)
})
