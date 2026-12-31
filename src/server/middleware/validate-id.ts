import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

const idSchema = z.object({ id: z.uuid() })

// idの形になっていないURLも、ないidと同じ404にする。
export const validateId = zValidator('param', idSchema, (result, c) => {
  if (!result.success) {
    return c.notFound()
  }
})
