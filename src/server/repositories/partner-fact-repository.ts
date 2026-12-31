import { and, desc, eq, sql } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { outings } from '@/db/schema/outings'
import { partnerFacts } from '@/db/schema/partner-facts'
import type { Transaction } from '@/server/repositories/run-in-transaction'

export type NewPartnerFact = Pick<
  typeof partnerFacts.$inferInsert,
  'id' | 'kind' | 'content' | 'learnedOn'
>

export type PartnerFactChanges = Partial<Omit<NewPartnerFact, 'id'>>

export function findPartnerFacts(userId: string, partnerId: string) {
  // 元のデートの日にちをあとで直しても、ずれないようにする。
  const learnedOn = sql<
    string | null
  >`coalesce(${outings.heldOn}, ${partnerFacts.learnedOn})`

  return getDatabase()
    .select({
      id: partnerFacts.id,
      kind: partnerFacts.kind,
      content: partnerFacts.content,
      learnedOn,
      sourceOutingNumber: outings.number,
    })
    .from(partnerFacts)
    .leftJoin(outings, eq(outings.id, partnerFacts.sourceOutingId))
    .where(
      and(
        eq(partnerFacts.userId, userId),
        eq(partnerFacts.partnerId, partnerId),
      ),
    )
    .orderBy(
      sql`${learnedOn} desc nulls last`,
      desc(partnerFacts.createdAt),
      // まとめて入れた項目は作った時刻が同じなので、開くたびに順番が変わらないようにする。
      partnerFacts.id,
    )
}

export async function findDislikes(userId: string) {
  const facts = await getDatabase()
    .select({ content: partnerFacts.content })
    .from(partnerFacts)
    .where(
      and(eq(partnerFacts.userId, userId), eq(partnerFacts.kind, 'dislike')),
    )
    .orderBy(partnerFacts.createdAt, partnerFacts.id)

  return facts.map(({ content }) => content)
}

// 同時に2回直しても混ざらないよう、トランザクションが終わるまで、ほかの保存を待たせる。
export async function lockPartnerFact(
  userId: string,
  id: string,
  transaction: Transaction,
) {
  const [fact] = await transaction
    .select({
      id: partnerFacts.id,
      sourceOutingId: partnerFacts.sourceOutingId,
    })
    .from(partnerFacts)
    .where(and(eq(partnerFacts.userId, userId), eq(partnerFacts.id, id)))
    .for('update')

  return fact
}

export async function insertPartnerFact(
  userId: string,
  fact: NewPartnerFact & { partnerId: string; sourceOutingId?: string },
  transaction: Transaction,
) {
  await transaction.insert(partnerFacts).values({ ...fact, userId })
}

export async function updatePartnerFact(
  userId: string,
  id: string,
  changes: PartnerFactChanges,
  transaction: Transaction,
) {
  await transaction
    .update(partnerFacts)
    .set(changes)
    .where(and(eq(partnerFacts.userId, userId), eq(partnerFacts.id, id)))
}

export async function deletePartnerFact(userId: string, id: string) {
  const [fact] = await getDatabase()
    .delete(partnerFacts)
    .where(and(eq(partnerFacts.userId, userId), eq(partnerFacts.id, id)))
    .returning({ id: partnerFacts.id })

  return fact
}
