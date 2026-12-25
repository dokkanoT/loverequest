import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

const numberSchema = z.object({ number: z.coerce.number().pipe(z.int32()) })

// 番号の形になっていないURLも、ない番号と同じ404にする。
export const validateNumber = zValidator('param', numberSchema, (result, c) => {
  if (!result.success) {
    return c.notFound()
  }
})
