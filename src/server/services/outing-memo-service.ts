import { insertIdea } from '@/server/repositories/idea-repository'
import {
  findOutingMemos,
  insertCarryover,
  type OutingMemo,
} from '@/server/repositories/outing-memo-repository'
import { lockOuting } from '@/server/repositories/outing-repository'
import { insertPartnerFact } from '@/server/repositories/partner-fact-repository'
import {
  lockPartner,
  updateNextNumber,
} from '@/server/repositories/partner-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'

export function addOutingMemo(
  userId: string,
  number: number,
  { id, kind, content }: OutingMemo,
) {
  return runInTransaction(async (transaction) => {
    const partner = await lockPartner(userId, transaction)
    const outing = await lockOuting(userId, number, transaction)
    if (!partner || !outing) {
      return 'not_found'
    }

    const memos = await findOutingMemos(userId, outing.id, transaction)
    if (memos.some((memo) => memo.id === id)) {
      return 'added'
    }

    const source = { partnerId: partner.id, sourceOutingId: outing.id }
    switch (kind) {
      case 'like':
      case 'dislike':
      case 'note':
        await insertPartnerFact(
          userId,
          { ...source, id, kind, content },
          transaction,
        )
        break
      case 'topic':
      case 'place':
        await insertIdea(
          userId,
          { ...source, id, kind, content, number: partner.nextNumber },
          transaction,
        )
        await updateNextNumber(userId, partner.nextNumber + 1, transaction)
        break
      case 'carryover':
        await insertCarryover(userId, { ...source, id, content }, transaction)
        break
    }

    return 'added'
  })
}
