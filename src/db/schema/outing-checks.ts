import { sql } from 'drizzle-orm'
import {
  check,
  pgEnum,
  snakeCase,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'
import { outings } from './outings.ts'
import { partners } from './partners.ts'

export const outingCheckKind = pgEnum('outing_check_kind', [
  'carryover',
  'todo',
])

export const outingChecks = snakeCase.table(
  'outing_checks',
  {
    ...commonColumns,
    partnerId: uuid()
      .notNull()
      .references(() => partners.id),
    content: text().notNull(),
    kind: outingCheckKind().notNull(),
    outingId: uuid().references(() => outings.id),
    sourceOutingId: uuid().references(() => outings.id),
    completedAt: timestamp({ withTimezone: true }),
  },
  (table) => [
    // carryoverは計画中のデート全部に出るので、デートを決めない。todoはそのデートだけに出る。
    check(
      'outing_checks_only_todo_has_outing',
      sql`(${table.kind} = 'todo') = (${table.outingId} is not null)`,
    ),
  ],
)
