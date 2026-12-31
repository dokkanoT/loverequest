import {
  deleteOutingCheck,
  insertTodo,
  lockOutingCheck,
  updateOutingCheck,
} from '@/server/repositories/outing-check-repository'
import { lockOuting } from '@/server/repositories/outing-repository'
import { lockPartner } from '@/server/repositories/partner-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'

type NewTodo = { id: string; outingNumber: number; content: string }

export function addTodo(
  userId: string,
  { id, outingNumber, content }: NewTodo,
) {
  return runInTransaction(async (transaction) => {
    // 同じやることが同時に2回届いても、1件しか増えないように待たせる。
    const partner = await lockPartner(userId, transaction)
    const outing = await lockOuting(userId, outingNumber, transaction)
    if (!partner || !outing) {
      return 'not_found'
    }

    if (!(await lockOutingCheck(userId, id, transaction))) {
      await insertTodo(
        userId,
        { id, content, partnerId: partner.id, outingId: outing.id },
        transaction,
      )
    }
    return 'added'
  })
}

type OutingCheckChanges = { content?: string; isCompleted?: boolean }

export function editOutingCheck(
  userId: string,
  id: string,
  { content, isCompleted }: OutingCheckChanges,
) {
  return runInTransaction(async (transaction) => {
    const check = await lockOutingCheck(userId, id, transaction)
    if (!check) {
      return 'not_found'
    }

    const shouldBeCompleted = isCompleted ?? check.completedAt !== null
    await updateOutingCheck(
      userId,
      id,
      // 送り直しで2回終わらせても、最初に終わった日時を残す。
      {
        content,
        completedAt: shouldBeCompleted
          ? (check.completedAt ?? new Date())
          : null,
      },
      transaction,
    )
    return 'changed'
  })
}

export async function removeOutingCheck(userId: string, id: string) {
  return (await deleteOutingCheck(userId, id)) ? 'removed' : 'not_found'
}
