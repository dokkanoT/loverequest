import {
  GitMergeIcon,
  GitPullRequestClosedIcon,
  GitPullRequestDraftIcon,
} from '@primer/octicons-react'
import { Label } from '@primer/react'
import Link from 'next/link'
import { formatHeldOn } from '@/domain/format-held-on'
import { DvssLabel } from '@/features/outings/components/dvss-label'
import type { Outing } from '@/features/outings/hooks/use-outings'
import styles from './outing-row.module.css'

const statusIcons = {
  draft: <GitPullRequestDraftIcon className={styles.draftIcon} />,
  merged: <GitMergeIcon className={styles.mergedIcon} />,
  closed: <GitPullRequestClosedIcon className={styles.closedIcon} />,
}

export function OutingRow({ outing }: { outing: Outing }) {
  const yen = outing.status === 'merged' ? outing.costYen : outing.budgetYen

  return (
    <li className={styles.row}>
      {statusIcons[outing.status]}
      <div className={styles.title}>
        <Link href={`/pulls/${outing.number}`} className={styles.link}>
          {outing.title}
        </Link>
        {outing.status === 'draft' && <Label variant="secondary">Draft</Label>}
        {outing.status === 'closed' && <Label variant="danger">Closed</Label>}
        {outing.isReviewRequired && (
          <Label variant="attention">review required</Label>
        )}
        {outing.isGroup && <Label variant="accent">group</Label>}
      </div>
      {outing.dvss && (
        <div className={styles.dvss}>
          <DvssLabel dvss={outing.dvss} />
        </div>
      )}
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
