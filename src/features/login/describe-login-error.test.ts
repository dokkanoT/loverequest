import { expect, test } from 'vitest'
import { describeLoginError } from '@/features/login/describe-login-error'

test('分かっているエラーは、理由を日本語で返す', () => {
  const error = { code: 'INVALID_EMAIL_OR_PASSWORD', status: 401 }

  expect(describeLoginError(error)).toBe('メールアドレスかパスワードが違います')
})

test('試しすぎたときは、待つように伝える', () => {
  expect(describeLoginError({ status: 429 })).toContain('少し待って')
})

test('知らないエラーでも、次にすることを伝える', () => {
  expect(describeLoginError({ status: 500 })).toContain('もう一度')
})
