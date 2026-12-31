import { reopenIdeasInOuting } from '@/server/repositories/idea-repository'
import {
  lockOuting,
  updateOutingStatus,
} from '@/server/repositories/outing-repository'
import { runInTransaction } from '@/server/repositories/run-in-transaction'
import { closeVisitedIdeas } from '@/server/services/outing-idea-service'

// 同じボタンを2回押したときや、送り直したときは、もう変わっているので、何もせず成功にする。

type MergeInput = {
  // 日にちが未定か、まだ先のときに、聞き直した日にち。
  heldOn?: string
  // サーバーの時刻では日本の朝が前の日になるので、端末の日付を受け取る。
  today: string
}

export function mergeOuting(
  userId: string,
  number: number,
  { heldOn: askedHeldOn, today }: MergeInput,
) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, number, transaction)
    if (!outing) {
      return 'not_found'
    }
    if (outing.status === 'merged') {
      return 'changed'
    }
    if (outing.status === 'closed') {
      return 'reopen_required'
    }

    const heldOn = askedHeldOn ?? outing.heldOn
    if (!heldOn) {
      return 'held_on_required'
    }
    // どちらも YYYY-MM-DD なので、文字の順番が日にちの順番になる。
    if (heldOn > today) {
      return 'not_held_yet'
    }

    await updateOutingStatus(
      userId,
      outing.id,
      { status: 'merged', heldOn },
      transaction,
    )
    await closeVisitedIdeas(userId, outing.id, transaction)
    return 'changed'
  })
}

export function closeOuting(userId: string, number: number) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, number, transaction)
    if (!outing) {
      return 'not_found'
    }
    if (outing.status === 'closed') {
      return 'changed'
    }
    if (outing.status === 'merged') {
      return 'already_merged'
    }

    await updateOutingStatus(
      userId,
      outing.id,
      { status: 'closed' },
      transaction,
    )
    return 'changed'
  })
}

// 間違えてMergeしたときも戻せる。書いた記録は消さないので、もう一度Mergeすればまた出る。
export function reopenOuting(userId: string, number: number) {
  return runInTransaction(async (transaction) => {
    const outing = await lockOuting(userId, number, transaction)
    if (!outing) {
      return 'not_found'
    }
    if (outing.status === 'draft') {
      return 'changed'
    }

    await updateOutingStatus(
      userId,
      outing.id,
      { status: 'draft' },
      transaction,
    )
    // 行っていないことになるので、Mergeで閉じた行きたい場所も戻す。中止では閉じていない。
    if (outing.status === 'merged') {
      await reopenIdeasInOuting(userId, outing.id, transaction)
    }
    return 'changed'
  })
}
