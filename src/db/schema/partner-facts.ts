import { date, pgEnum, snakeCase, text, uuid } from 'drizzle-orm/pg-core'
import { commonColumns } from './common-columns.ts'
import { outings } from './outings.ts'
import { partners } from './partners.ts'

export const partnerFactKind = pgEnum('partner_fact_kind', [
  'like',
  'dislike',
  'note',
  'unknown',
])

export const partnerFacts = snakeCase.table('partner_facts', {
  ...commonColumns,
  partnerId: uuid()
    .notNull()
    .references(() => partners.id),
  kind: partnerFactKind().notNull(),
  content: text().notNull(),
  learnedOn: date({ mode: 'string' }),
  sourceOutingId: uuid().references(() => outings.id),
})
