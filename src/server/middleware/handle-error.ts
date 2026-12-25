import type { ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { readErrorCode } from '@/domain/read-error-code'

export const handleError: ErrorHandler = (error, c) => {
  // 壊れたJSONなど、送る側の間違い。アプリの不具合ではないので、ログに残さない。
  if (error instanceof HTTPException) {
    return c.json(
      {
        error: {
          code: 'invalid_request',
          message: '送られた内容を読み取れませんでした',
        },
      },
      error.status,
    )
  }

  console.error(describeUnexpectedError(error))

  return c.json(
    {
      error: {
        code: 'internal_error',
        message: 'うまくいきませんでした。もう一度試してください',
      },
    },
    500,
  )
}

// エラーの本文には、デートや相手の情報が混ざることがある。種類、番号、起きた場所だけを残す。
function describeUnexpectedError(error: Error) {
  const places = error.stack
    ?.split('\n')
    .filter((line) => /^\s+at /.test(line))
    .join('\n')

  return `${error.name}(${readErrorCode(error.cause ?? error)})\n${places}`
}
