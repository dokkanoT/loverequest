import { Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateJson } from '@/server/middleware/validate-json'
import { validateNumber } from '@/server/middleware/validate-number'
import { createIdea, editIdea, listIdeas } from '@/server/services/idea-service'

const contentSchema = z.string().trim().min(1)

const newIdeaSchema = z.object({
  id: z.uuid(),
  kind: z.enum(['place', 'topic']),
  content: contentSchema,
})

const ideaChangesSchema = z
  .object({ content: contentSchema, isClosed: z.boolean() })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0)

export const ideas = new Hono<OwnerEnv>()
  .get('/', async (c) =>
    c.json({ ideas: await listIdeas(c.get('userId')) }, 200),
  )
  .post('/', validateJson(newIdeaSchema), async (c) => {
    const idea = await createIdea(c.get('userId'), c.req.valid('json'))

    if (!idea) {
      return c.json(
        {
          error: {
            code: 'partner_required',
            message: '先に、相手の呼び名を登録してください',
          },
        },
        409,
      )
    }

    return c.json({ idea }, 201)
  })
  .patch(
    '/:number',
    validateNumber,
    validateJson(ideaChangesSchema),
    async (c) => {
      const { number } = c.req.valid('param')
      const changes = c.req.valid('json')
      const result = await editIdea(c.get('userId'), number, changes)

      if (result === 'not_found') {
        return c.json(
          {
            error: {
              code: result,
              message: 'このIssueは見つかりませんでした',
            },
          },
          404,
        )
      }

      return c.json({ ok: true }, 200)
    },
  )
