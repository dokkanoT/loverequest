import { Hono } from 'hono'
import { requireOwner } from '@/server/middleware/require-owner'
import { auth } from '@/server/routes/auth'
import { health } from '@/server/routes/health'

export const app = new Hono()
  .basePath('/api')
  .route('/health', health)
  .route('/auth', auth)
  // ここから下は、全部ログイン必須。ログインなしで呼べるものだけを、この上に置く。
  .use(requireOwner)

app.notFound((c) =>
  c.json(
    { error: { code: 'not_found', message: '見つかりませんでした' } },
    404,
  ),
)

export type AppType = typeof app
