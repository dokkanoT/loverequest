import { Hono } from 'hono'
import { health } from '@/server/routes/health'

export const app = new Hono().basePath('/api').route('/health', health)

app.notFound((c) =>
  c.json(
    { error: { code: 'not_found', message: '見つかりませんでした' } },
    404,
  ),
)

export type AppType = typeof app
