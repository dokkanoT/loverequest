import {
  deletePartnerFact,
  insertPartnerFact,
  lockPartnerFact,
  type NewPartnerFact,
  type PartnerFactChanges,
  updatePartnerFact,
} from '@/server/repositories/partner-fact-repository'
import { lockPartner } from '@/server/repositories/partner-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'

export function addPartnerFact(userId: string, newFact: NewPartnerFact) {
  return runInTransaction(async (transaction) => {
    // 同じ項目が同時に2回届いても、1件しか増えないように待たせる。
    const partner = await lockPartner(userId, transaction)
    if (!partner) {
      return 'partner_required'
    }

    if (!(await lockPartnerFact(userId, newFact.id, transaction))) {
      await insertPartnerFact(
        userId,
        { ...newFact, partnerId: partner.id },
        transaction,
      )
    }
    return 'added'
  })
}

export function editPartnerFact(
  userId: string,
  id: string,
  { learnedOn, ...changes }: PartnerFactChanges,
) {
  return runInTransaction(async (transaction) => {
    const fact = await lockPartnerFact(userId, id, transaction)
    if (!fact) {
      return 'not_found'
    }

    await updatePartnerFact(
      userId,
      id,
      // 元のデートがある項目は、そのデートの日にちを見る。2か所に日にちを持たせない。
      { ...changes, learnedOn: fact.sourceOutingId ? null : learnedOn },
      transaction,
    )
    return 'changed'
  })
}

export async function removePartnerFact(userId: string, id: string) {
  return (await deletePartnerFact(userId, id)) ? 'removed' : 'not_found'
}
