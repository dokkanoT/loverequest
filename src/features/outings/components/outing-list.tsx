'use client'

import { GitMergeIcon, GitPullRequestIcon } from '@primer/octicons-react'
import { Banner, Button, Spinner, Stack, Text } from '@primer/react'
import { useState } from 'react'
import { OutingRow } from '@/features/outings/components/outing-row'
import { useOutings } from '@/features/outings/hooks/use-outings'
import styles from './outing-list.module.css'

export function OutingList() {
  const { data: outings, isError, refetch } = useOutings()
  const [status, setStatus] = useState<'draft' | 'merged'>('draft')

  if (isError) {
    return (
      <Banner
        variant="critical"
        title="デートを読み込めませんでした"
        primaryAction={
          <Banner.PrimaryAction
            className={styles.retryButton}
            onClick={() => refetch()}
          >
            もう一度読み込む
          </Banner.PrimaryAction>
        }
      />
    )
  }

  if (!outings) {
    return <Spinner srText="読み込み中" />
  }

  const openOutings = outings.filter((outing) => outing.status === 'draft')
  const mergedOutings = outings.filter((outing) => outing.status === 'merged')
  const shownOutings = status === 'draft' ? openOutings : mergedOutings

  return (
    <Stack>
      <div className={styles.box}>
        <div className={styles.toggle}>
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
        </div>
        <div className={styles.columnNames} aria-hidden="true">
          <span className={styles.titleColumnName}>デート</span>
          <span>日にち</span>
          <span>場所</span>
          <span className={styles.yenColumnName}>金額</span>
        </div>
        {shownOutings.length > 0 ? (
          <ul className={styles.rows}>
            {shownOutings.map((outing) => (
              <OutingRow key={outing.id} outing={outing} />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>
            {status === 'draft'
              ? '計画中のデートはありません'
              : '行ってきたデートは、まだありません'}
          </p>
        )}
      </div>
      <Text size="small" className={styles.footnote}>
        revertはできない。次のPRで直そう
      </Text>
    </Stack>
  )
}
