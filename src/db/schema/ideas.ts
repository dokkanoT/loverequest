import {
  integer,
  pgEnum,
  snakeCase,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'
import { outings } from './outings.ts'
import { partners } from './partners.ts'

export const ideaKind = pgEnum('idea_kind', ['place', 'topic'])

export const ideas = snakeCase.table(
  'ideas',
  {
    ...commonColumns,
    partnerId: uuid()
      .notNull()
      .references(() => partners.id),
    number: integer().notNull(),
    kind: ideaKind().notNull(),
    content: text().notNull(),
    sourceOutingId: uuid().references(() => outings.id),
    usedOutingId: uuid().references(() => outings.id),
    closedAt: timestamp({ withTimezone: true }),
  },
  (table) => [unique().on(table.partnerId, table.number)],
)
