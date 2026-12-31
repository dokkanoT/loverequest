import { findDeniedWords } from '@/domain/denylist'
import { calculateDvss } from '@/domain/dvss'
import { parseOutingSearch } from '@/domain/parse-outing-search'
import { meetsScoreCondition } from '@/domain/score-condition'
import { findOutingChecks } from '@/server/repositories/outing-check-repository'
import { findOutingMemos } from '@/server/repositories/outing-memo-repository'
import { findOutingRecord } from '@/server/repositories/outing-record-repository'
import {
  deleteStops,
  findOutingById,
  findOutingByNumber,
  findOutings,
  findStops,
  insertOuting,
  insertStops,
  lockOuting,
  type NewOuting,
  type NewStop,
  type OutingChanges,
  updateOuting,
} from '@/server/repositories/outing-repository'
import { findDislikes } from '@/server/repositories/partner-fact-repository'
import {
  lockPartner,
  updateNextNumber,
} from '@/server/repositories/partner-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'

export function listOutings(userId: string) {
  return searchOutings(userId, '')
}

export async function searchOutings(userId: string, search: string) {
  const { statuses, scoreConditions, words } = parseOutingSearch(search)
  const foundOutings = await findOutings(userId, {
    // 中止したデートは、is:closed と書いたときだけ出す。
    statuses: statuses.length > 0 ? statuses : ['draft', 'merged'],
    words,
  })

  const outings = foundOutings.map(
    ({ submittedAt, dvssValues, ...outing }) => ({
      ...outing,
      // 下書きのまま忘れても気づけるよう、確定するまで出す。
      isReviewRequired: outing.status === 'merged' && submittedAt === null,
      dvss: submittedAt && dvssValues ? calculateDvss(dvssValues) : null,
    }),
  )

  // 点数はDBに保存していないので、読んでから絞る。
  return outings.filter(({ dvss }) =>
    scoreConditions.every(
      (condition) => dvss && meetsScoreCondition(dvss.score, condition),
    ),
  )
}

export async function getOuting(userId: string, number: number) {
  const outing = await findOutingByNumber(userId, number)
  if (!outing) {
    return null
  }

  const isDraft = outing.status === 'draft'
  const [stops, memos, record, checks, dislikes] = await Promise.all([
    findStops(userId, outing.id),
    findOutingMemos(userId, outing.id),
    findOutingRecord(userId, outing.id),
    findOutingChecks(userId, outing.id, {
      // 対策は、これからのデートで試すもの。行ってきたデートには出さない。
      includesCarryovers: isDraft,
    }),
    // 行ってきたデートの流れは、もう変えられないので照合しない。
    isDraft ? findDislikes(userId) : [],
  ])

  return {
    ...outing,
    stops,
    memos,
    record: record ?? null,
    checks,
    deniedWords: findDeniedWords(stops, dislikes),
  }
}

// 相手の呼び名がまだ登録されていなければ、何もせずnullを返す。
export function createOuting(userId: string, newOuting: NewOuting) {
  return runInTransaction(async (transaction) => {
    const partner = await lockPartner(userId, transaction)
    if (!partner) {
      return null
    }

    const existingOuting = await findOutingById(
      userId,
      newOuting.id,
      transaction,
    )
    if (existingOuting) {
      return existingOuting
    }

    const number = partner.nextNumber
    await insertOuting(
      userId,
      { ...newOuting, partnerId: partner.id, number },
      transaction,
    )
    await updateNextNumber(userId, number + 1, transaction)

    return { id: newOuting.id, number }
  })
}

// 計画をそのまま実績として直すので、行ってきたデートも編集できる。
export async function editOuting(
  userId: string,
  number: number,
  changes: OutingChanges,
) {
  return (await updateOuting(userId, number, changes)) ?? null
}

export function replaceStops(userId: string, number: number, stops: NewStop[]) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, number, transaction)
    if (!outing) {
      return null
    }

    await deleteStops(userId, outing.id, transaction)
    if (stops.length > 0) {
      await insertStops(userId, outing.id, stops, transaction)
    }

    return { id: outing.id, number: outing.number }
  })
}
