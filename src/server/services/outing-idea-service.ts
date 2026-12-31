import {
  closeIdeas,
  findOpenIdeasInOuting,
  lockIdea,
  updateIdea,
} from '@/server/repositories/idea-repository'
import {
  findStops,
  insertLastStop,
  lockOuting,
} from '@/server/repositories/outing-repository'
import {
  runInTransaction,
  type Transaction,
} from '@/server/repositories/run-in-transaction'

type AddIdeaInput = { ideaNumber: number; stopId: string }

export function addIdeaToOuting(
  userId: string,
  outingNumber: number,
  { ideaNumber, stopId }: AddIdeaInput,
) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, outingNumber, transaction)
    const idea = await lockIdea(userId, ideaNumber, transaction)
    if (!outing || !idea) {
      return 'not_found'
    }

    // 送り直しをエラーにしないよう、デートの状態より先に見る。
    const stops = await findStops(userId, outing.id, transaction)
    if (stops.some((stop) => stop.id === stopId)) {
      return 'added'
    }
    if (outing.status !== 'draft') {
      return 'draft_required'
    }
    if (idea.kind !== 'place') {
      return 'place_required'
    }

    await insertLastStop(
      userId,
      outing.id,
      { id: stopId, place: idea.content },
      transaction,
    )
    await updateIdea(userId, idea.id, { usedOutingId: outing.id }, transaction)
    return 'added'
  })
}

export async function closeVisitedIdeas(
  userId: string,
  outingId: string,
  transaction: Transaction,
) {
  const stops = await findStops(userId, outingId, transaction)
  const ideas = await findOpenIdeasInOuting(userId, outingId, transaction)

  // 計画の途中で流れから外した場所は、行っていないので開いたままにする。
  const visitedIdeas = ideas.filter(({ content }) =>
    stops.some(({ place }) => place.includes(content)),
  )
  await closeIdeas(
    userId,
    visitedIdeas.map(({ id }) => id),
    new Date(),
    transaction,
  )
}
