import { Hono } from 'hono'
import { z } from 'zod'
import type { OwnerEnv } from '@/server/middleware/require-owner'
import { validateJson } from '@/server/middleware/validate-json'
import { createPartner, getPartner } from '@/server/services/partner-service'

const newPartnerSchema = z.object({
  id: z.uuid(),
  nickname: z.string().trim().min(1),
})

export const partners = new Hono<OwnerEnv>()
  .get('/current', async (c) =>
    c.json({ partner: await getPartner(c.get('userId')) }, 200),
  )
  .post('/', validateJson(newPartnerSchema), async (c) => {
    const partner = await createPartner(c.get('userId'), c.req.valid('json'))

    if (!partner) {
      return c.json(
        {
          error: {
            code: 'partner_already_exists',
            message: '呼び名は、もう登録されています',
          },
        },
        409,
      )
    }

    return c.json({ partner }, 201)
  })
