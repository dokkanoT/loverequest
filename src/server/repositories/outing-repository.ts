import { and, desc, eq, inArray } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { outingRecords } from '@/db/schema/outing-records'
import { outings } from '@/db/schema/outings'
import type { Transaction } from '@/server/repositories/run-in-transaction'

type OutingStatus = (typeof outings.$inferSelect)['status']

export type NewOuting = Pick<
  typeof outings.$inferInsert,
  | 'id'
  | 'title'
  | 'description'
  | 'heldOn'
  | 'area'
  | 'meeting'
  | 'budgetYen'
  | 'isGroup'
>

export function findOutingsByStatus(userId: string, statuses: OutingStatus[]) {
  return (
    getDatabase()
      .select({
        id: outings.id,
        number: outings.number,
        title: outings.title,
        status: outings.status,
        heldOn: outings.heldOn,
        area: outings.area,
        isGroup: outings.isGroup,
        budgetYen: outings.budgetYen,
        recordId: outingRecords.id,
        costYen: outingRecords.costYen,
      })
      .from(outings)
      .leftJoin(outingRecords, eq(outingRecords.outingId, outings.id))
      .where(and(eq(outings.userId, userId), inArray(outings.status, statuses)))
      // PostgreSQLの降順では、空の値が先に来る。日にちが未定のデートは、これからのものなので一番上でよい。
      .orderBy(desc(outings.heldOn), desc(outings.number))
  )
}

export async function findOutingById(
  userId: string,
  id: string,
  transaction: Transaction,
) {
  const [outing] = await transaction
    .select({ id: outings.id, number: outings.number })
    .from(outings)
    .where(and(eq(outings.userId, userId), eq(outings.id, id)))

  return outing
}

export async function insertOuting(
  userId: string,
  outing: NewOuting & { partnerId: string; number: number },
  transaction: Transaction,
) {
  await transaction.insert(outings).values({ ...outing, userId })
}
