import { Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateId } from '@/server/middleware/validate-id'
import { validateJson } from '@/server/middleware/validate-json'
import {
  addPartnerFact,
  editPartnerFact,
  removePartnerFact,
} from '@/server/services/partner-fact-service'

const newFactSchema = z.object({
  id: z.uuid(),
  kind: z.enum(['like', 'dislike', 'note', 'unknown']),
  content: z.string().trim().min(1),
  learnedOn: z.iso.date().nullish(),
})

const factChangesSchema = newFactSchema
  .omit({ id: true })
  // 分かったことを「まだ知らないこと」に戻すと、元のデートの1行メモの一覧から消えてしまう。
  .extend({ kind: newFactSchema.shape.kind.exclude(['unknown']) })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0)

const factNotFound = {
  error: { code: 'not_found', message: 'この項目は見つかりませんでした' },
}

export const partnerFacts = new Hono<OwnerEnv>()
  .post('/', validateJson(newFactSchema), async (c) => {
    const result = await addPartnerFact(c.get('userId'), c.req.valid('json'))

    if (result === 'partner_required') {
      return c.json(
        {
          error: {
            code: result,
            message: '先に、相手の呼び名を登録してください',
          },
        },
        409,
      )
    }

    return c.json({ ok: true }, 201)
  })
  .patch('/:id', validateId, validateJson(factChangesSchema), async (c) => {
    const { id } = c.req.valid('param')
    const changes = c.req.valid('json')
    const result = await editPartnerFact(c.get('userId'), id, changes)

    return result === 'not_found'
      ? c.json(factNotFound, 404)
      : c.json({ ok: true }, 200)
  })
  .delete('/:id', validateId, async (c) => {
    const { id } = c.req.valid('param')
    const result = await removePartnerFact(c.get('userId'), id)

    return result === 'not_found'
      ? c.json(factNotFound, 404)
      : c.json({ ok: true }, 200)
  })
