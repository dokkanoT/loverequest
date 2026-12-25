import { app } from '@/server/app'

export function postJson(path: string, body: object, Cookie: string) {
  return app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie },
    body: JSON.stringify(body),
  })
}
