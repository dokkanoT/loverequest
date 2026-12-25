import { Hono } from 'hono'
import { z } from 'zod'
import { validateJson } from '@/server/middleware/validate-json'
import { validateNumber } from '@/server/middleware/validate-number'
import {
  createOuting,
  editOuting,
  getOuting,
  listOutings,
  replaceStops,
  searchOutings,
} from '@/server/services/outing-service'
import type { OwnerEnv } from '../middleware/require-owner'

const newOutingSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1),
  description: z.string().nullish(),
  heldOn: z.iso.date().nullish(),
  area: z.string().nullish(),
  meeting: z.string().nullish(),
  budgetYen: z.int32().nonnegative().nullish(),
  isGroup: z.boolean().optional(),
})

const outingChangesSchema = newOutingSchema
  .omit({ id: true })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0)

const stopsSchema = z.object({
  // 並んでいる順が、そのまま流れの順番になる。
  stops: z.array(
    z.object({
      id: z.uuid(),
      timeLabel: z.string().nullish(),
      place: z.string().trim().min(1),
      activity: z.string().nullish(),
      memo: z.string().nullish(),
    }),
  ),
})

const searchSchema = z.object({ search: z.string().max(200) })

const outingNotFound = {
  error: { code: 'not_found', message: 'このデートは見つかりませんでした' },
}

export const outing = new Hono<OwnerEnv>()
  .get('/', async (c) => {
    const outings = await listOutings(c.get('userId'))

    return c.json({ outings }, 200)
  })
  .post('/', validateJson(newOutingSchema), async (c) => {
    const outing = await createOuting(c.get('userId'), c.req.valid('json'))

    if (!outing) {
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

    return c.json({ outing }, 201)
  })
  // 言葉には相手の情報が入ることがある。URLはサーバーの記録に残るので、本文で受け取る。
  .post('/search', validateJson(searchSchema), async (c) => {
    const { search } = c.req.valid('json')
    const outings = await searchOutings(c.get('userId'), search)

    return c.json({ outings }, 200)
  })
  .get('/:number', validateNumber, async (c) => {
    const { number } = c.req.valid('param')
    const outing = await getOuting(c.get('userId'), number)

    return outing ? c.json({ outing }, 200) : c.json(outingNotFound, 404)
  })
  .patch(
    '/:number',
    validateNumber,
    validateJson(outingChangesSchema),
    async (c) => {
      const { number } = c.req.valid('param')
      const changes = c.req.valid('json')
      const outing = await editOuting(c.get('userId'), number, changes)

      return outing ? c.json({ outing }, 200) : c.json(outingNotFound, 404)
    },
  )
  .put(
    '/:number/stops',
    validateNumber,
    validateJson(stopsSchema),
    async (c) => {
      const { number } = c.req.valid('param')
      const { stops } = c.req.valid('json')
      const outing = await replaceStops(c.get('userId'), number, stops)

      return outing ? c.json({ outing }, 200) : c.json(outingNotFound, 404)
    },
  )
