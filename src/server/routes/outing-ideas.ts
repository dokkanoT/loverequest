import { Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateJson } from '@/server/middleware/validate-json'
import { validateNumber } from '@/server/middleware/validate-number'
import { addIdeaToOuting } from '@/server/services/outing-idea-service'

const addIdeaSchema = z.object({
  ideaNumber: z.int32(),
  // 流れに足す行のid。送り直しで二重に足さないよう、画面側で作る。
  stopId: z.uuid(),
})

const refusalMessages = {
  not_found: 'デートかIssueが見つかりませんでした',
  draft_required: '計画中のデートにだけ入れられます',
  place_required: '流れに入れられるのは、行きたい場所だけです',
}

export const outingIdeas = new Hono<OwnerEnv>().post(
  '/:number/ideas',
  validateNumber,
  validateJson(addIdeaSchema),
  async (c) => {
    const { number } = c.req.valid('param')
    const input = c.req.valid('json')
    const result = await addIdeaToOuting(c.get('userId'), number, input)

    if (result !== 'added') {
      return c.json(
        { error: { code: result, message: refusalMessages[result] } },
        result === 'not_found' ? 404 : 409,
      )
    }

    return c.json({ ok: true }, 200)
  },
)
