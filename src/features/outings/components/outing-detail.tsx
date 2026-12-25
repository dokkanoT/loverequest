'use client'

import { ChevronLeftIcon } from '@primer/octicons-react'
import { Banner, Heading, Spinner, Stack, StateLabel } from '@primer/react'
import Link from 'next/link'
import { OutingSchedule } from '@/features/outings/components/outing-schedule'
import { SectionBox } from '@/features/outings/components/section-box'
import { StopTimeline } from '@/features/outings/components/stop-timeline'
import {
  type OutingWithStops,
  useOuting,
} from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'
import styles from './outing-detail.module.css'

const statusLabels = {
  draft: { status: 'draft', text: 'Draft' },
  merged: { status: 'pullMerged', text: 'Merged' },
  closed: { status: 'pullClosed', text: 'Closed' },
} as const

function OutingContent({ outing }: { outing: OutingWithStops }) {
  const { status, text } = statusLabels[outing.status]

  return (
    <>
      <Heading as="h1" variant="large" className={styles.title}>
        {outing.title} <span className={styles.muted}>#{outing.number}</span>
      </Heading>
      <div>
        <StateLabel status={status}>{text}</StateLabel>
      </div>
      <div className={styles.sections}>
        <SectionBox title="Description">
          <p className={styles.description}>
            {outing.description ?? (
              <span className={styles.muted}>メモは、まだありません</span>
            )}
          </p>
        </SectionBox>
        <SectionBox title="予定" className={styles.schedule}>
          <OutingSchedule outing={outing} />
        </SectionBox>
        <SectionBox title="Commits" note={`流れ・${outing.stops.length}件`}>
          <StopTimeline stops={outing.stops} />
        </SectionBox>
      </div>
    </>
  )
}

export function OutingDetail({ number }: { number: string }) {
  const { data: outing, error } = useOuting(number)

  return (
    <Stack>
      <Link href="/pulls" className={styles.backLink}>
        <ChevronLeftIcon />
        Pull requests
      </Link>
      {outing && <OutingContent outing={outing} />}
      {!outing && error && (
        <Banner variant="critical" title={describeRequestError(error)} />
      )}
      {!outing && !error && <Spinner srText="読み込み中" />}
    </Stack>
  )
}
