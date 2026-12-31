import { Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateId } from '@/server/middleware/validate-id'
import { validateJson } from '@/server/middleware/validate-json'
import {
  addTodo,
  editOutingCheck,
  removeOutingCheck,
} from '@/server/services/outing-check-service'

const contentSchema = z.string().trim().min(1)

const newTodoSchema = z.object({
  id: z.uuid(),
  outingNumber: z.int32(),
  content: contentSchema,
})

const checkChangesSchema = z
  .object({ content: contentSchema, isCompleted: z.boolean() })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0)

const outingNotFound = {
  error: { code: 'not_found', message: 'このデートは見つかりませんでした' },
}

const checkNotFound = {
  error: { code: 'not_found', message: 'この項目は見つかりませんでした' },
}

export const outingChecks = new Hono<OwnerEnv>()
  .post('/', validateJson(newTodoSchema), async (c) => {
    const result = await addTodo(c.get('userId'), c.req.valid('json'))

    return result === 'not_found'
      ? c.json(outingNotFound, 404)
      : c.json({ ok: true }, 201)
  })
  .patch('/:id', validateId, validateJson(checkChangesSchema), async (c) => {
    const { id } = c.req.valid('param')
    const changes = c.req.valid('json')
    const result = await editOutingCheck(c.get('userId'), id, changes)

    return result === 'not_found'
      ? c.json(checkNotFound, 404)
      : c.json({ ok: true }, 200)
  })
  .delete('/:id', validateId, async (c) => {
    const { id } = c.req.valid('param')
    const result = await removeOutingCheck(c.get('userId'), id)

    return result === 'not_found'
      ? c.json(checkNotFound, 404)
      : c.json({ ok: true }, 200)
  })
