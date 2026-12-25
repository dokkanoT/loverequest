import type { ErrorHandler } from 'hono'
import { readErrorCode } from '@/domain/read-error-code'

export const handleError: ErrorHandler = (error, c) => {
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
