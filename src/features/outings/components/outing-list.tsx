'use client'

import { GitMergeIcon, GitPullRequestIcon } from '@primer/octicons-react'
import { Button, Spinner, Stack, Text } from '@primer/react'
import { useState } from 'react'
import { LoadErrorBanner } from '@/features/outings/components/load-error-banner'
import { OutingTable } from '@/features/outings/components/outing-table'
import { useOutings } from '@/features/outings/hooks/use-outings'
import styles from './outing-list.module.css'

export function OutingList() {
  const { data: outings, isError, refetch } = useOutings()
  const [status, setStatus] = useState<'draft' | 'merged'>('draft')

  // 読み直しに失敗しても、前に読み込めたものは出したままにする。
  if (!outings) {
    return isError ? (
      <LoadErrorBanner onRetry={() => refetch()} />
    ) : (
      <Spinner srText="読み込み中" />
    )
  }

  const openOutings = outings.filter((outing) => outing.status === 'draft')
  const mergedOutings = outings.filter((outing) => outing.status === 'merged')

  return (
    <Stack>
      <OutingTable
        outings={status === 'draft' ? openOutings : mergedOutings}
        emptyMessage={
          status === 'draft'
            ? '計画中のデートはありません'
            : '行ってきたデートは、まだありません'
        }
        header={
          <>
            <Button
              variant="invisible"
              leadingVisual={GitPullRequestIcon}
              aria-pressed={status === 'draft'}
              className={styles.toggleButton}
              onClick={() => setStatus('draft')}
            >
              {openOutings.length} Open
            </Button>
            <Button
              variant="invisible"
              leadingVisual={GitMergeIcon}
              aria-pressed={status === 'merged'}
              className={styles.toggleButton}
              onClick={() => setStatus('merged')}
            >
              {mergedOutings.length} Merged
            </Button>
          </>
        }
      />
      <Text size="small" className={styles.footnote}>
        revertはできない。次のPRで直そう
      </Text>
    </Stack>
  )
}
