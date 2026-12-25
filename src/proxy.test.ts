import { NextRequest } from 'next/server'
import { expect, test } from 'vitest'
import { proxy } from '@/proxy'

test('ログインしていなければ、/login へ案内する', () => {
  const response = proxy(new NextRequest('http://localhost:3000/pulls'))

  expect(response.headers.get('Location')).toBe('http://localhost:3000/login')
})

test('ログインのCookieがあれば、そのまま通す', () => {
  const headers = { Cookie: 'better-auth.session_token=for-test' }
  const response = proxy(
    new NextRequest('http://localhost:3000/pulls', { headers }),
  )

  expect(response.headers.has('Location')).toBe(false)
})
