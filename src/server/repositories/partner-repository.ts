import { eq } from 'drizzle-orm'
import { getDatabase } from '@/db/client'
import { partners } from '@/db/schema/partners'
import type { Transaction } from '@/server/repositories/run-in-transaction'

export type NewPartner = Pick<typeof partners.$inferInsert, 'id' | 'nickname'>

export async function findPartner(userId: string) {
  const [partner] = await getDatabase()
    .select({ id: partners.id, nickname: partners.nickname })
    .from(partners)
    .where(eq(partners.userId, userId))

  return partner
}

export async function insertPartner(userId: string, partner: NewPartner) {
  await getDatabase()
    .insert(partners)
    .values({ ...partner, userId })
    .onConflictDoNothing({ target: partners.id })
}

// 同時に2つ作っても番号が重ならないよう、トランザクションが終わるまで、ほかの採番を待たせる。
export async function lockPartner(userId: string, transaction: Transaction) {
  const [partner] = await transaction
    .select({ id: partners.id, nextNumber: partners.nextNumber })
    .from(partners)
    .where(eq(partners.userId, userId))
    .for('update')

  return partner
}

export async function updateNextNumber(
  userId: string,
  nextNumber: number,
  transaction: Transaction,
) {
  await transaction
    .update(partners)
    .set({ nextNumber })
    .where(eq(partners.userId, userId))
}
