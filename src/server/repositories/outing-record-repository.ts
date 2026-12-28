import { and, eq } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { outingRecords } from '@/db/schema/outing-records'
import type { Transaction } from '@/server/repositories/run-in-transaction'

export type OutingRecord = Required<
  Pick<
    typeof outingRecords.$inferInsert,
    | 'id'
    | 'costYen'
    | 'impression'
    | 'fun'
    | 'talk'
    | 'closeness'
    | 'nextPlan'
    | 'discovery'
    | 'incident'
  >
>

export async function findOutingRecord(
  userId: string,
  outingId: string,
  database: Transaction | ReturnType<typeof getDatabase> = getDatabase(),
) {
  const [record] = await database
    .select({
      id: outingRecords.id,
      costYen: outingRecords.costYen,
      impression: outingRecords.impression,
      fun: outingRecords.fun,
      talk: outingRecords.talk,
      closeness: outingRecords.closeness,
      nextPlan: outingRecords.nextPlan,
      discovery: outingRecords.discovery,
      incident: outingRecords.incident,
      submittedAt: outingRecords.submittedAt,
    })
    .from(outingRecords)
    .where(
      and(
        eq(outingRecords.userId, userId),
        eq(outingRecords.outingId, outingId),
      ),
    )

  return record
}

// 2台で別々に書き始めるとidが違うので、idではなくデートで同じ記録かを見分ける。
export async function upsertOutingRecord(
  userId: string,
  outingId: string,
  { id, ...contents }: OutingRecord,
  transaction: Transaction,
) {
  await transaction
    .insert(outingRecords)
    .values({ id, ...contents, userId, outingId })
    .onConflictDoUpdate({
      target: outingRecords.outingId,
      set: contents,
      setWhere: eq(outingRecords.userId, userId),
    })
}

export async function updateSubmittedAt(
  userId: string,
  outingId: string,
  submittedAt: Date,
  transaction: Transaction,
) {
  await transaction
    .update(outingRecords)
    .set({ submittedAt })
    .where(
      and(
        eq(outingRecords.userId, userId),
        eq(outingRecords.outingId, outingId),
      ),
    )
}
