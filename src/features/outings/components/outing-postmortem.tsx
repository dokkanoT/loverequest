'use client'

import { Banner, Heading, Stack, Text } from '@primer/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { formatHeldOn } from '@/domain/format-held-on'
import { BackLink } from '@/features/outings/components/back-link'
import { OutingLoader } from '@/features/outings/components/outing-loader'
import { OutingMemoBox } from '@/features/outings/components/outing-memo-box'
import { OutingRecordForm } from '@/features/outings/components/outing-record-form'
import { OutingStateLabel } from '@/features/outings/components/outing-state-label'
import {
  type OutingWithStops,
  useOutingToEdit,
} from '@/features/outings/hooks/use-outing'
import {
  type RecordToSave,
  useSaveOutingRecord,
} from '@/features/outings/hooks/use-save-outing-record'
import { createMemo, type NewMemo } from '@/features/outings/outing-memo-kinds'
import styles from './outing-postmortem.module.css'

function PostmortemContent({ outing }: { outing: OutingWithStops }) {
  // 書きかけの1行メモがあるまま記録を送ると、メモが消えてしまう。両方から見えるよう、ここで持つ。
  const [memo, setMemo] = useState(() => createMemo('like'))
  const [isMemoLeft, setIsMemoLeft] = useState(false)
  const { mutate, isPending, error } = useSaveOutingRecord(outing.number)
  const router = useRouter()
  const isClosed = outing.status === 'closed'

  function handleMemoChange(changedMemo: NewMemo) {
    setMemo(changedMemo)
    setIsMemoLeft(false)
  }

  function handleSave(recordToSave: RecordToSave) {
    if (memo.content.trim() !== '') {
      setIsMemoLeft(true)
      document.getElementById('memo-content')?.focus()
      return
    }

    mutate(recordToSave, {
      // ここに書くと、保存を待つ間に別の画面へ移ったときは呼ばれず、引き戻さない。
      onSuccess: () => router.replace(`/pulls/${outing.number}`),
    })
  }

  return (
    <>
      <Heading as="h1" variant="large" className={styles.title}>
        Postmortem: {outing.title}{' '}
        <span className={styles.muted}>#{outing.number}</span>
      </Heading>
      <Stack direction="horizontal" gap="condensed" align="center">
        <OutingStateLabel outingStatus={outing.status} />
        <Text className={styles.muted}>
          {outing.heldOn ? formatHeldOn(outing.heldOn) : '日にち未定'}
        </Text>
      </Stack>
      {isClosed && (
        <Banner
          variant="warning"
          title="中止したデートです。1行メモは書けます。記録を書くには、先にReopenしてください"
        />
      )}
      {/* 保存を待つ間に書き足したものは送られず、消えてしまう。終わるまで、全部を書けなくする。 */}
      <fieldset className={styles.sections} disabled={isPending}>
        <OutingMemoBox
          number={outing.number}
          memos={outing.memos}
          memo={memo}
          isMemoLeft={isMemoLeft}
          onChange={handleMemoChange}
        />
        {!isClosed && (
          <OutingRecordForm
            outing={outing}
            isPending={isPending}
            error={error}
            onSubmit={handleSave}
          />
        )}
      </fieldset>
    </>
  )
}

export function OutingPostmortem({ number }: { number: string }) {
  const { data, error } = useOutingToEdit(number)

  return (
    <Stack>
      <BackLink href={`/pulls/${number}`}>#{number}</BackLink>
      <OutingLoader outing={data} error={error}>
        {(outing) => <PostmortemContent outing={outing} />}
      </OutingLoader>
    </Stack>
  )
}
