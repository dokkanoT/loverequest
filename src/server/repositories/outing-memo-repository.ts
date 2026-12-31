import { and, eq, inArray, sql } from 'drizzle-orm'
import { unionAll } from 'drizzle-orm/pg-core'
import { getDatabase } from '@/db/client'
import { ideas } from '@/db/schema/ideas'
import { outingChecks } from '@/db/schema/outing-checks'
import { partnerFacts } from '@/db/schema/partner-facts'
import type { Transaction } from '@/server/repositories/run-in-transaction'

type FactKind = 'like' | 'dislike' | 'note'
type IdeaKind = 'topic' | 'place'
type OutingMemoKind = FactKind | IdeaKind | 'carryover'

export type OutingMemo = { id: string; kind: OutingMemoKind; content: string }

type MemoSource = { partnerId: string; sourceOutingId: string }

// 1行メモは3つの表に分かれて入る。書いた順に並べるため、まとめて読む。
export function findOutingMemos(
  userId: string,
  outingId: string,
  database: Transaction | ReturnType<typeof getDatabase> = getDatabase(),
) {
  const facts = database
    .select({
      id: partnerFacts.id,
      kind: sql<OutingMemoKind>`${partnerFacts.kind}::text`.as('kind'),
      content: partnerFacts.content,
      createdAt: partnerFacts.createdAt,
    })
    .from(partnerFacts)
    .where(
      and(
        eq(partnerFacts.userId, userId),
        eq(partnerFacts.sourceOutingId, outingId),
        inArray(partnerFacts.kind, ['like', 'dislike', 'note']),
      ),
    )
  const foundIdeas = database
    .select({
      id: ideas.id,
      kind: sql<OutingMemoKind>`${ideas.kind}::text`.as('kind'),
      content: ideas.content,
      createdAt: ideas.createdAt,
    })
    .from(ideas)
    .where(and(eq(ideas.userId, userId), eq(ideas.sourceOutingId, outingId)))
  const carryovers = database
    .select({
      id: outingChecks.id,
      kind: sql<OutingMemoKind>`${outingChecks.kind}::text`.as('kind'),
      content: outingChecks.content,
      createdAt: outingChecks.createdAt,
    })
    .from(outingChecks)
    .where(
      and(
        eq(outingChecks.userId, userId),
        eq(outingChecks.sourceOutingId, outingId),
        eq(outingChecks.kind, 'carryover'),
      ),
    )

  return unionAll(facts, foundIdeas, carryovers).orderBy(sql`created_at`)
}

export async function insertPartnerFact(
  userId: string,
  fact: MemoSource & { id: string; kind: FactKind; content: string },
  transaction: Transaction,
) {
  await transaction.insert(partnerFacts).values({ ...fact, userId })
}

export async function insertIdea(
  userId: string,
  idea: MemoSource & {
    id: string
    kind: IdeaKind
    content: string
    number: number
  },
  transaction: Transaction,
) {
  await transaction.insert(ideas).values({ ...idea, userId })
}

export async function insertCarryover(
  userId: string,
  carryover: MemoSource & { id: string; content: string },
  transaction: Transaction,
) {
  await transaction
    .insert(outingChecks)
    .values({ ...carryover, userId, kind: 'carryover' })
}
