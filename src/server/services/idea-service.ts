import {
  findIdeaById,
  findIdeas,
  insertIdea,
  lockIdea,
  type NewIdea,
  updateIdea,
} from '@/server/repositories/idea-repository'
import {
  lockPartner,
  updateNextNumber,
} from '@/server/repositories/partner-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'

export function listIdeas(userId: string) {
  return findIdeas(userId)
}

// 相手の呼び名がまだ登録されていなければ、何もせずnullを返す。
export function createIdea(userId: string, newIdea: NewIdea) {
  return runInTransaction(async (transaction) => {
    const partner = await lockPartner(userId, transaction)
    if (!partner) {
      return null
    }

    const existingIdea = await findIdeaById(userId, newIdea.id, transaction)
    if (existingIdea) {
      return existingIdea
    }

    const number = partner.nextNumber
    await insertIdea(
      userId,
      { ...newIdea, partnerId: partner.id, number },
      transaction,
    )
    await updateNextNumber(userId, number + 1, transaction)

    return { id: newIdea.id, number }
  })
}

type IdeaChanges = { content?: string; isClosed?: boolean }

export function editIdea(
  userId: string,
  number: number,
  { content, isClosed }: IdeaChanges,
) {
  return runInTransaction(async (transaction) => {
    const idea = await lockIdea(userId, number, transaction)
    if (!idea) {
      return 'not_found'
    }

    const shouldBeClosed = isClosed ?? idea.closedAt !== null
    await updateIdea(
      userId,
      idea.id,
      // 送り直しで2回閉じても、最初に閉じた日時を残す。
      {
        content,
        closedAt: shouldBeClosed ? (idea.closedAt ?? new Date()) : null,
      },
      transaction,
    )
    return 'changed'
  })
}
