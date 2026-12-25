import { DrizzleQueryError } from 'drizzle-orm/errors'
import { readErrorCode } from '../domain/read-error-code.ts'

// エラーの本文には、表に入っている値が混ざることがある。GitHub Actionsのログは誰でも読めるので、
// マイグレーションに書いたSQLと、エラーの番号だけを出す。
export function describeMigrationError(error: unknown) {
  if (error instanceof DrizzleQueryError) {
    return `マイグレーションを当てられませんでした(${readErrorCode(error.cause)})\n${error.query}`
  }

  return `マイグレーションを当てられませんでした(${readErrorCode(error)})`
}
