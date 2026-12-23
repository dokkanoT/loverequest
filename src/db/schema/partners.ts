import { date, integer, snakeCase, text } from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'

export const partners = snakeCase.table('partners', {
  ...commonColumns,
  nickname: text().notNull(),
  anniversary: date({ mode: 'string' }),
  memo: text(),
  // outingsとideasで共通の連番。次に使う番号を持つ。
  nextNumber: integer().notNull().default(1),
})
