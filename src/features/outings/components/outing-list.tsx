'use client'

import { GitMergeIcon, GitPullRequestIcon } from '@primer/octicons-react'
import { Spinner, Stack, Text } from '@primer/react'
import { useState } from 'react'
import { OutingTable } from '@/features/outings/components/outing-table'
import { useOutings } from '@/features/outings/hooks/use-outings'
import { LoadErrorBanner } from '@/shared/load-error-banner'
import { ToggleButton } from '@/shared/toggle-button'
import styles from './outing-list.module.css'

export function OutingList() {
  const { data: outings, isError, refetch } = useOutings()
  const [status, setStatus] = useState<'draft' | 'merged'>('draft')

  // 読み直しに失敗しても、前に読み込めたものは出したままにする。
  if (!outings) {
    return isError ? (
      <LoadErrorBanner
        title="デートを読み込めませんでした"
        onRetry={() => refetch()}
      />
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
            <ToggleButton
              leadingVisual={GitPullRequestIcon}
              isSelected={status === 'draft'}
              onClick={() => setStatus('draft')}
            >
              {`${openOutings.length} Open`}
            </ToggleButton>
            <ToggleButton
              leadingVisual={GitMergeIcon}
              isSelected={status === 'merged'}
              onClick={() => setStatus('merged')}
            >
              {`${mergedOutings.length} Merged`}
            </ToggleButton>
          </>
        }
      />
      <Text size="small" className={styles.footnote}>
        revertはできない。次のPRで直そう
      </Text>
    </Stack>
  )
}
