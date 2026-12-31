import { Hono } from 'hono'
import { handleError } from '@/server/middleware/handle-error'
import { requireOwner } from '@/server/middleware/require-owner'
import { auth } from '@/server/routes/auth'
import { health } from '@/server/routes/health'
import { ideas } from '@/server/routes/ideas'
import { outingChecks } from '@/server/routes/outing-checks'
import { outingIdeas } from '@/server/routes/outing-ideas'
import { outingMemos } from '@/server/routes/outing-memos'
import { outingRecord } from '@/server/routes/outing-record'
import { outingStatus } from '@/server/routes/outing-status'
import { outing } from '@/server/routes/outings'
import { partnerFacts } from '@/server/routes/partner-facts'
import { partners } from '@/server/routes/partners'

export const app = new Hono()
  .basePath('/api')
  .route('/health', health)
  .route('/auth', auth)
  // ここから下は、全部ログイン必須。ログインなしで呼べるものだけを、この上に置く。
  .use(requireOwner)
  .route('/partners', partners)
  .route('/facts', partnerFacts)
  .route('/ideas', ideas)
  .route('/checks', outingChecks)
  .route('/outings', outing)
  .route('/outings', outingStatus)
  .route('/outings', outingRecord)
  .route('/outings', outingMemos)
  .route('/outings', outingIdeas)

app.notFound((c) =>
  c.json(
    { error: { code: 'not_found', message: '見つかりませんでした' } },
    404,
  ),
)

app.onError(handleError)

export type AppType = typeof app
