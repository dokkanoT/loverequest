import { and, desc, eq, inArray, isNull } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { getDatabase } from '@/db/client'
import { ideas } from '@/db/schema/ideas'
import { outings } from '@/db/schema/outings'
import type { Transaction } from '@/server/repositories/run-in-transaction'

export type NewIdea = Pick<typeof ideas.$inferInsert, 'id' | 'kind' | 'content'>

const sourceOutings = alias(outings, 'source_outings')
const usedOutings = alias(outings, 'used_outings')

export function findIdeas(userId: string) {
  return getDatabase()
    .select({
      id: ideas.id,
      number: ideas.number,
      kind: ideas.kind,
      content: ideas.content,
      closedAt: ideas.closedAt,
      sourceOuting: {
        number: sourceOutings.number,
        title: sourceOutings.title,
      },
      usedOuting: {
        number: usedOutings.number,
        title: usedOutings.title,
        status: usedOutings.status,
      },
    })
    .from(ideas)
    .leftJoin(sourceOutings, eq(sourceOutings.id, ideas.sourceOutingId))
    .leftJoin(usedOutings, eq(usedOutings.id, ideas.usedOutingId))
    .where(eq(ideas.userId, userId))
    .orderBy(desc(ideas.number))
}

export async function findIdeaById(
  userId: string,
  id: string,
  transaction: Transaction,
) {
  const [idea] = await transaction
    .select({ id: ideas.id, number: ideas.number })
    .from(ideas)
    .where(and(eq(ideas.userId, userId), eq(ideas.id, id)))

  return idea
}

export async function insertIdea(
  userId: string,
  idea: NewIdea & {
    partnerId: string
    number: number
    sourceOutingId?: string
  },
  transaction: Transaction,
) {
  await transaction.insert(ideas).values({ ...idea, userId })
}

// 同時に2回直しても混ざらないよう、トランザクションが終わるまで、ほかの保存を待たせる。
export async function lockIdea(
  userId: string,
  number: number,
  transaction: Transaction,
) {
  const [idea] = await transaction
    .select({
      id: ideas.id,
      kind: ideas.kind,
      content: ideas.content,
      closedAt: ideas.closedAt,
    })
    .from(ideas)
    .where(and(eq(ideas.userId, userId), eq(ideas.number, number)))
    .for('update')

  return idea
}

export async function updateIdea(
  userId: string,
  id: string,
  changes: { content?: string; closedAt?: Date | null; usedOutingId?: string },
  transaction: Transaction,
) {
  await transaction
    .update(ideas)
    .set(changes)
    .where(and(eq(ideas.userId, userId), eq(ideas.id, id)))
}

export function findOpenIdeasInOuting(
  userId: string,
  outingId: string,
  transaction: Transaction,
) {
  return transaction
    .select({ id: ideas.id, content: ideas.content })
    .from(ideas)
    .where(
      and(
        eq(ideas.userId, userId),
        eq(ideas.usedOutingId, outingId),
        isNull(ideas.closedAt),
      ),
    )
}

export async function closeIdeas(
  userId: string,
  ids: string[],
  closedAt: Date,
  transaction: Transaction,
) {
  await transaction
    .update(ideas)
    .set({ closedAt })
    .where(and(eq(ideas.userId, userId), inArray(ideas.id, ids)))
}

export async function reopenIdeasInOuting(
  userId: string,
  outingId: string,
  transaction: Transaction,
) {
  await transaction
    .update(ideas)
    .set({ closedAt: null })
    .where(and(eq(ideas.userId, userId), eq(ideas.usedOutingId, outingId)))
}
