import { zValidator } from '@hono/zod-validator'
import type { ZodType } from 'zod'

// 標準のエラーは形が違い、送られた内容も混ざるので、ほかのエラーと同じ形で返す。
export function validateJson<Schema extends ZodType>(schema: Schema) {
  return zValidator('json', schema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          error: {
            code: 'invalid_input',
            message: '入力した内容を確かめてください',
          },
        },
        400,
      )
    }
  })
}
