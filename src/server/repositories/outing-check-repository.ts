import { and, eq, isNull, or } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { outingChecks } from '@/db/schema/outing-checks'
import { outings } from '@/db/schema/outings'
import type { Transaction } from '@/server/repositories/run-in-transaction'

export function findOutingChecks(
  userId: string,
  outingId: string,
  { includesCarryovers }: { includesCarryovers: boolean },
) {
  const isTodoOfOuting = eq(outingChecks.outingId, outingId)
  const isOpenCarryover = and(
    eq(outingChecks.kind, 'carryover'),
    isNull(outingChecks.completedAt),
  )

  return (
    getDatabase()
      .select({
        id: outingChecks.id,
        kind: outingChecks.kind,
        content: outingChecks.content,
        completedAt: outingChecks.completedAt,
        sourceOutingNumber: outings.number,
      })
      .from(outingChecks)
      .leftJoin(outings, eq(outings.id, outingChecks.sourceOutingId))
      .where(
        and(
          eq(outingChecks.userId, userId),
          includesCarryovers
            ? or(isTodoOfOuting, isOpenCarryover)
            : isTodoOfOuting,
        ),
      )
      // まとめて入れたものは作った時刻が同じなので、開くたびに順番が変わらないようにする。
      .orderBy(outingChecks.kind, outingChecks.createdAt, outingChecks.id)
  )
}

// 同時に2回直しても混ざらないよう、トランザクションが終わるまで、ほかの保存を待たせる。
export async function lockOutingCheck(
  userId: string,
  id: string,
  transaction: Transaction,
) {
  const [check] = await transaction
    .select({ id: outingChecks.id, completedAt: outingChecks.completedAt })
    .from(outingChecks)
    .where(and(eq(outingChecks.userId, userId), eq(outingChecks.id, id)))
    .for('update')

  return check
}

export async function insertTodo(
  userId: string,
  todo: { id: string; content: string; partnerId: string; outingId: string },
  transaction: Transaction,
) {
  await transaction
    .insert(outingChecks)
    .values({ ...todo, userId, kind: 'todo' })
}

export async function updateOutingCheck(
  userId: string,
  id: string,
  changes: { content?: string; completedAt: Date | null },
  transaction: Transaction,
) {
  await transaction
    .update(outingChecks)
    .set(changes)
    .where(and(eq(outingChecks.userId, userId), eq(outingChecks.id, id)))
}

export async function deleteOutingCheck(userId: string, id: string) {
  const [check] = await getDatabase()
    .delete(outingChecks)
    .where(and(eq(outingChecks.userId, userId), eq(outingChecks.id, id)))
    .returning({ id: outingChecks.id })

  return check
}
