'use client'

import { PencilIcon } from '@primer/octicons-react'
import { Heading, LinkButton, Stack, StateLabel } from '@primer/react'
import Link from 'next/link'
import { BackLink } from '@/features/outings/components/back-link'
import { DraftActions } from '@/features/outings/components/draft-actions'
import { OutingLoader } from '@/features/outings/components/outing-loader'
import { OutingSchedule } from '@/features/outings/components/outing-schedule'
import { ReopenAction } from '@/features/outings/components/reopen-action'
import { SectionBox } from '@/features/outings/components/section-box'
import { StopTimeline } from '@/features/outings/components/stop-timeline'
import {
  type OutingWithStops,
  useOuting,
} from '@/features/outings/hooks/use-outing'
import formControlStyles from '@/shared/form-control.module.css'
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
      <div className={styles.heading}>
        <Heading as="h1" variant="large" className={styles.title}>
          {outing.title} <span className={styles.muted}>#{outing.number}</span>
        </Heading>
        <LinkButton
          as={Link}
          href={`/pulls/${outing.number}/edit`}
          leadingVisual={PencilIcon}
          className={formControlStyles.control}
        >
          編集
        </LinkButton>
      </div>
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
          <Stack>
            <StopTimeline stops={outing.stops} />
            <LinkButton
              as={Link}
              href={`/pulls/${outing.number}/commits`}
              className={formControlStyles.control}
            >
              流れを編集
            </LinkButton>
          </Stack>
        </SectionBox>
        {outing.status === 'draft' ? (
          <DraftActions outing={outing} />
        ) : (
          <ReopenAction number={outing.number} status={outing.status} />
        )}
      </div>
    </>
  )
}

export function OutingDetail({ number }: { number: string }) {
  const { data, error } = useOuting(number)

  return (
    <Stack>
      <BackLink href="/pulls">Pull requests</BackLink>
      <OutingLoader outing={data} error={error}>
        {(outing) => <OutingContent outing={outing} />}
      </OutingLoader>
    </Stack>
  )
}
