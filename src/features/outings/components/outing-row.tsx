import { GitMergeIcon, GitPullRequestDraftIcon } from '@primer/octicons-react'
import { Label } from '@primer/react'
import Link from 'next/link'
import { formatHeldOn } from '@/domain/format-held-on'
import type { Outing } from '@/features/outings/hooks/use-outings'
import styles from './outing-row.module.css'

export function OutingRow({ outing }: { outing: Outing }) {
  const isMerged = outing.status === 'merged'
  const yen = isMerged ? outing.costYen : outing.budgetYen

  return (
    <li className={styles.row}>
      {isMerged ? (
        <GitMergeIcon className={styles.mergedIcon} />
      ) : (
        <GitPullRequestDraftIcon className={styles.draftIcon} />
      )}
      <div className={styles.title}>
        <Link href={`/pulls/${outing.number}`} className={styles.link}>
          {outing.title}
        </Link>
        {!isMerged && <Label variant="secondary">Draft</Label>}
        {outing.isReviewRequired && (
          <Label variant="attention">review required</Label>
        )}
        {outing.isGroup && <Label variant="accent">group</Label>}
      </div>
      <div className={styles.details}>
        <span className={styles.number}>#{outing.number}</span>
        <span className={styles.heldOn}>
          {outing.heldOn ? formatHeldOn(outing.heldOn) : '日にち未定'}
        </span>
        {outing.area && <span className={styles.area}>{outing.area}</span>}
        {yen !== null && (
          <span className={styles.yen}>{yen.toLocaleString('ja-JP')}円</span>
        )}
      </div>
    </li>
  )
}
