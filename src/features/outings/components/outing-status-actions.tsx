import { Banner, Stack } from '@primer/react'
import { useRef } from 'react'
import { DraftActions } from '@/features/outings/components/draft-actions'
import { ReopenAction } from '@/features/outings/components/reopen-action'
import {
  type StatusChange,
  useChangeOutingStatus,
} from '@/features/outings/hooks/use-change-outing-status'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'
import styles from './outing-status-actions.module.css'

export function OutingStatusActions({ outing }: { outing: OutingWithStops }) {
  // 状態が変わるとボタンは入れ替わる。断られた理由が一緒に消えないよう、ここで持つ。
  const { mutate, isPending, error } = useChangeOutingStatus(outing.number)
  const boxRef = useRef<HTMLElement>(null)

  function changeStatus(change: StatusChange) {
    mutate(change, {
      // 押したボタンは消えるので、キーボードの位置がページの先頭に戻らないようにする。
      onSuccess: () => boxRef.current?.focus({ preventScroll: true }),
    })
  }

  return (
    <section
      ref={boxRef}
      tabIndex={-1}
      className={styles.box}
      aria-label="状態の変更"
    >
      <Stack>
        {outing.status === 'draft' ? (
          <DraftActions
            heldOn={outing.heldOn}
            isPending={isPending}
            onChange={changeStatus}
          />
        ) : (
          <ReopenAction
            status={outing.status}
            isPending={isPending}
            onReopen={() => changeStatus({ action: 'reopen' })}
          />
        )}
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
      </Stack>
    </section>
  )
}
