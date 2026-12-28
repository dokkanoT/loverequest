import {
  findOutingRecord,
  type OutingRecord,
  updateSubmittedAt,
  upsertOutingRecord,
} from '@/server/repositories/outing-record-repository'
import { lockOuting } from '@/server/repositories/outing-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'

// デート中に書き始められるよう、Mergeの前でも保存できる。確定したあとに直しても、下書きには戻さない。
export function saveOutingRecord(
  userId: string,
  number: number,
  record: OutingRecord,
) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, number, transaction)
    if (!outing) {
      return 'not_found'
    }
    if (outing.status === 'closed') {
      return 'reopen_required'
    }

    await upsertOutingRecord(userId, outing.id, record, transaction)
    return 'saved'
  })
}

export function submitOutingRecord(userId: string, number: number) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, number, transaction)
    if (!outing) {
      return 'not_found'
    }

    // 送り直しをエラーにしないよう、デートの状態より先に見る。
    const record = await findOutingRecord(userId, outing.id, transaction)
    if (record?.submittedAt) {
      return 'saved'
    }
    if (outing.status === 'closed') {
      return 'reopen_required'
    }
    if (outing.status === 'draft') {
      return 'merge_required'
    }
    if (!record) {
      return 'record_required'
    }

    await updateSubmittedAt(userId, outing.id, new Date(), transaction)
    return 'saved'
  })
}
