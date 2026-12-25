import { DetailedError } from 'hono/client'

export function describeRequestError(error: Error) {
  // APIまで届いて断られたとき。理由はAPIが日本語で返している。
  if (error instanceof DetailedError) {
    return (
      error.detail?.data?.error?.message ??
      'うまくいきませんでした。時間をおいて、もう一度試してください'
    )
  }

  return 'つながりませんでした。電波を確かめて、もう一度試してください'
}
