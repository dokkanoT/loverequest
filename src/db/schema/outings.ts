import {
  boolean,
  date,
  integer,
  pgEnum,
  snakeCase,
  text,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'
import { partners } from './partners.ts'

export const outingStatus = pgEnum('outing_status', [
  'draft',
  'merged',
  'closed',
])

export const outings = snakeCase.table(
  'outings',
  {
    ...commonColumns,
    partnerId: uuid()
      .notNull()
      .references(() => partners.id),
    number: integer().notNull(),
    title: text().notNull(),
    description: text(),
    status: outingStatus().notNull().default('draft'),
    heldOn: date({ mode: 'string' }),
    area: text(),
    meeting: text(),
    budgetYen: integer(),
    isGroup: boolean().notNull().default(false),
  },
  (table) => [unique().on(table.partnerId, table.number)],
)
