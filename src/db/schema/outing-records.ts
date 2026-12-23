import {
  integer,
  pgEnum,
  snakeCase,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'
import { outings } from './outings.ts'

export const dvssLevel = pgEnum('dvss_level', ['N', 'L', 'H'])

export const outingRecords = snakeCase.table('outing_records', {
  ...commonColumns,
  outingId: uuid()
    .notNull()
    .unique()
    .references(() => outings.id),
  costYen: integer(),
  impression: text(),
  fun: dvssLevel(),
  talk: dvssLevel(),
  closeness: dvssLevel(),
  nextPlan: dvssLevel(),
  discovery: dvssLevel(),
  incident: dvssLevel(),
  submittedAt: timestamp({ withTimezone: true }),
})
