import { beforeEach, expect, test } from 'vitest'
import { getDatabase } from '@/db/client'
import { users } from '@/db/schema/auth'
import { deleteEverything } from '@/testing/delete-everything'
import { postToAuth, signUp } from '@/testing/owner'
import { ownerPassword, testVariables } from '@/testing/variables'

const { OWNER_EMAIL } = testVariables

beforeEach(deleteEverything)

test('OWNER_EMAILと違うアドレスは、登録できない', async () => {
  const response = await signUp('someone@example.com')

  expect(response.status).toBe(403)
  expect(await getDatabase().select().from(users)).toEqual([])
})

test('OWNER_EMAILなら登録でき、ログインが30日続く', async () => {
  const response = await signUp(OWNER_EMAIL)

  expect(response.status).toBe(200)
  expect(response.headers.get('Set-Cookie')).toContain('Max-Age=2592000')
})

test('OWNER_EMAILでも、2回目の登録はできない', async () => {
  await signUp(OWNER_EMAIL)
  await signUp(OWNER_EMAIL)

  expect(await getDatabase().select().from(users)).toHaveLength(1)
})

test('パスワードが違うと、ログインできない', async () => {
  await signUp(OWNER_EMAIL)

  const wrong = { email: OWNER_EMAIL, password: 'wrong-password' }
  const right = { email: OWNER_EMAIL, password: ownerPassword }

  expect((await postToAuth('sign-in/email', wrong)).status).toBe(401)
  expect((await postToAuth('sign-in/email', right)).status).toBe(200)
})
