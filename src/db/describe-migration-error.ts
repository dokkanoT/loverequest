import { DrizzleQueryError } from 'drizzle-orm/errors'

// エラーの本文には、表に入っている値が混ざることがある。GitHub Actionsのログは誰でも読めるので、
// マイグレーションに書いたSQLと、エラーの番号だけを出す。
export function describeMigrationError(error: unknown) {
  if (error instanceof DrizzleQueryError) {
    return `マイグレーションを当てられませんでした(${readErrorCode(error.cause)})\n${error.query}`
  }

  return `マイグレーションを当てられませんでした(${readErrorCode(error)})`
}

function readErrorCode(error: unknown) {
  if (error instanceof Error && 'code' in error) {
    return String(error.code)
  }

  return '番号なし'
}
