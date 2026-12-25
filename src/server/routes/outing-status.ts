import { type Context, Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateJson } from '@/server/middleware/validate-json'
import { validateNumber } from '@/server/middleware/validate-number'
import {
  closeOuting,
  mergeOuting,
  reopenOuting,
} from '@/server/services/outing-status-service'

const mergeSchema = z.object({
  heldOn: z.iso.date().optional(),
  today: z.iso.date(),
})

const refusalMessages = {
  not_found: 'このデートは見つかりませんでした',
  reopen_required: '中止したデートです。先にReopenしてください',
  held_on_required: '行ってきた日を入れてください',
  not_held_yet: '日にちがまだ先です。行ってきた日を入れてください',
  already_merged: '行ってきたデートは、中止にできません',
}

type StatusChangeResult = 'changed' | keyof typeof refusalMessages

function respond(c: Context, result: StatusChangeResult) {
  if (result === 'changed') {
    return c.json({ ok: true }, 200)
  }

  return c.json(
    { error: { code: result, message: refusalMessages[result] } },
    result === 'not_found' ? 404 : 409,
  )
}

export const outingStatus = new Hono<OwnerEnv>()
  .post(
    '/:number/merge',
    validateNumber,
    validateJson(mergeSchema),
    async (c) => {
      const { number } = c.req.valid('param')
      const input = c.req.valid('json')

      return respond(c, await mergeOuting(c.get('userId'), number, input))
    },
  )
  .post('/:number/close', validateNumber, async (c) => {
    const { number } = c.req.valid('param')

    return respond(c, await closeOuting(c.get('userId'), number))
  })
  .post('/:number/reopen', validateNumber, async (c) => {
    const { number } = c.req.valid('param')

    return respond(c, await reopenOuting(c.get('userId'), number))
  })
