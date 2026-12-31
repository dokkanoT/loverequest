import { Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateJson } from '@/server/middleware/validate-json'
import { validateNumber } from '@/server/middleware/validate-number'
import { addOutingMemo } from '@/server/services/outing-memo-service'

const memoSchema = z.object({
  id: z.uuid(),
  kind: z.enum(['like', 'dislike', 'note', 'topic', 'place', 'carryover']),
  content: z.string().trim().min(1),
})

export const outingMemos = new Hono<OwnerEnv>().post(
  '/:number/commits',
  validateNumber,
  validateJson(memoSchema),
  async (c) => {
    const { number } = c.req.valid('param')
    const memo = c.req.valid('json')
    const result = await addOutingMemo(c.get('userId'), number, memo)

    if (result === 'not_found') {
      return c.json(
        {
          error: { code: result, message: 'このデートは見つかりませんでした' },
        },
        404,
      )
    }

    return c.json({ ok: true }, 200)
  },
)
