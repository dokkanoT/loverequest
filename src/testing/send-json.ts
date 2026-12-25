import { app } from '@/server/app'

export function sendJson(
  method: 'POST' | 'PATCH' | 'PUT',
  path: string,
  body: object,
  Cookie: string,
) {
  return app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie },
    body: JSON.stringify(body),
  })
}

export function postJson(path: string, body: object, Cookie: string) {
  return sendJson('POST', path, body, Cookie)
}
