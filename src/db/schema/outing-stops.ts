import { integer, snakeCase, text, uuid } from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'
import { outings } from './outings.ts'

export const outingStops = snakeCase.table('outing_stops', {
  ...commonColumns,
  outingId: uuid()
    .notNull()
    .references(() => outings.id),
  position: integer().notNull(),
  // 「13:00」も「夕方」も入れるので、時刻の型にしない。
  timeLabel: text(),
  place: text().notNull(),
  activity: text(),
  memo: text(),
})
