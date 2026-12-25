import { and, desc, eq, inArray } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { outingRecords } from '@/db/schema/outing-records'
import { outings } from '@/db/schema/outings'

type OutingStatus = (typeof outings.$inferSelect)['status']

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
