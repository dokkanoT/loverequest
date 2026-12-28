import { type Context, Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateJson } from '@/server/middleware/validate-json'
import { validateNumber } from '@/server/middleware/validate-number'
import {
  saveOutingRecord,
  submitOutingRecord,
} from '@/server/services/outing-record-service'

const levelSchema = z.enum(['N', 'L', 'H']).nullable()

// 丸ごと置き換えるので、送り忘れた項目を黙って空にしないよう、空のときもnullで送ってもらう。
const recordSchema = z.object({
  id: z.uuid(),
  costYen: z.int32().nonnegative().nullable(),
  impression: z.string().nullable(),
  fun: levelSchema,
  talk: levelSchema,
  closeness: levelSchema,
  nextPlan: levelSchema,
  discovery: levelSchema,
  incident: levelSchema,
})

const refusalMessages = {
  not_found: 'このデートは見つかりませんでした',
  reopen_required: '中止したデートです。先にReopenしてください',
  merge_required: 'まだ計画中のデートです。先にMergeしてください',
  record_required: '記録がまだありません。先に保存してください',
}

type RecordResult = 'saved' | keyof typeof refusalMessages

function respond(c: Context, result: RecordResult) {
  if (result === 'saved') {
    return c.json({ ok: true }, 200)
  }

  return c.json(
    { error: { code: result, message: refusalMessages[result] } },
    result === 'not_found' ? 404 : 409,
  )
}

export const outingRecord = new Hono<OwnerEnv>()
  .put(
    '/:number/record',
    validateNumber,
    validateJson(recordSchema),
    async (c) => {
      const { number } = c.req.valid('param')
      const record = c.req.valid('json')

      return respond(c, await saveOutingRecord(c.get('userId'), number, record))
    },
  )
  .post('/:number/record/submit', validateNumber, async (c) => {
    const { number } = c.req.valid('param')

    return respond(c, await submitOutingRecord(c.get('userId'), number))
  })
