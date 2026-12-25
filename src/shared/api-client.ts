import { hc } from 'hono/client'
import type { AppType } from '@/server/app'

// 画面を開くときの案内(proxy.ts)はCookieがあるかしか見ない。期限が切れていたことは、ここで初めて分かる。
async function fetchOrGoToLogin(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init)

  if (response.status === 401) {
    window.location.assign('/login')
  }

  return response
}

export const apiClient = hc<AppType>('/', { fetch: fetchOrGoToLogin }).api
