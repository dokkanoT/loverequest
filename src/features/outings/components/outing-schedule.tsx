import { formatHeldOn } from '@/domain/format-held-on'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import styles from './outing-schedule.module.css'

export function OutingSchedule({ outing }: { outing: OutingWithStops }) {
  const { heldOn, area, meeting, budgetYen, isGroup } = outing

  return (
    <dl className={styles.schedule}>
      <dt>日にち</dt>
      <dd>{heldOn ? formatHeldOn(heldOn) : '未定'}</dd>
      <dt>場所</dt>
      <dd>{area ?? '未定'}</dd>
      <dt>集合</dt>
      <dd>{meeting ?? '未定'}</dd>
      <dt>予算</dt>
      <dd>
        {budgetYen === null ? '未定' : `${budgetYen.toLocaleString('ja-JP')}円`}
      </dd>
      {isGroup && (
        <>
          <dt>人数</dt>
          <dd>ほかの人も一緒</dd>
        </>
      )}
    </dl>
  )
}
