import { app } from '@/server/app'
import { ownerPassword, testVariables } from './variables'

export function postToAuth(path: string, body: object) {
  return app.request(`/api/auth/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: testVariables.BETTER_AUTH_URL,
    },
    body: JSON.stringify(body),
  })
}

export function signUp(email: string) {
  return postToAuth('sign-up/email', {
    email,
    password: ownerPassword,
    name: 'owner',
  })
}

// 次のリクエストの Cookie ヘッダーに、そのまま渡せる形にする。
export function readCookie(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')
}
