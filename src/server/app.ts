import { Hono } from 'hono'

export const app = new Hono().basePath('/api')

app.notFound((c) =>
  c.json({ error: { code: 'not_found', message: '見つかりませんでした' } }, 404),
)

export type AppType = typeof app
