import { Banner, Button, Stack } from '@primer/react'
import { useRef, useState } from 'react'
import { OutingCheckRow } from '@/features/outings/components/outing-check-row'
import { SectionBox } from '@/features/outings/components/section-box'
import {
  useAddTodo,
  useEditOutingCheck,
} from '@/features/outings/hooks/use-change-outing-checks'
import type {
  OutingCheck,
  OutingWithStops,
} from '@/features/outings/hooks/use-outing'
import { AddForm } from '@/shared/add-form'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './outing-checks.module.css'

export function OutingChecks({ outing }: { outing: OutingWithStops }) {
  const { number, status, checks } = outing
  // 終わった対策は一覧から消える。押し間違えても戻せるよう、直前の1つだけ覚えておく。
  const [completedCarryover, setCompletedCarryover] =
    useState<OutingCheck | null>(null)
  const undoRef = useRef<HTMLDivElement>(null)
  const add = useAddTodo(number)
  const edit = useEditOutingCheck(number)
  const pendingCount = checks.filter((check) => !check.completedAt).length

  function changeCompletion(check: OutingCheck, isCompleted: boolean) {
    // 送っている間もボタンは無効にしない。無効にすると、キーボードの位置が失われる。
    if (edit.isPending) {
      return
    }

    edit.mutate(
      { check, changes: { isCompleted } },
      {
        onSuccess: () => {
          if (check.kind === 'carryover') {
            setCompletedCarryover(isCompleted ? check : null)
            // 押した行は消えるので、キーボードの位置がページの先頭に戻らないようにする。
            undoRef.current?.focus({ preventScroll: true })
          }
        },
      },
    )
  }

  return (
    <SectionBox
      title="Checks"
      note={pendingCount > 0 ? `残り${pendingCount}件` : '残りなし'}
    >
      <Stack>
        {checks.length > 0 && (
          <ul className={styles.checks} aria-label="Checks">
            {checks.map((check) => (
              <OutingCheckRow
                key={check.id}
                check={check}
                outingNumber={number}
                onToggle={() => changeCompletion(check, !check.completedAt)}
              />
            ))}
          </ul>
        )}
        <div ref={undoRef} tabIndex={-1} role="status" className={styles.undo}>
          {completedCarryover && (
            <>
              <span>「{completedCarryover.content}」を終わりにしました</span>
              <Button
                className={formControlStyles.control}
                onClick={() => changeCompletion(completedCarryover, false)}
              >
                元に戻す
              </Button>
            </>
          )}
        </div>
        {edit.error && (
          <Banner
            variant="critical"
            title={describeRequestError(edit.error)}
            role="alert"
          />
        )}
        {status === 'draft' && (
          <AddForm
            label="やることを足す"
            placeholder="例：店を予約する"
            isPending={add.isPending}
            error={add.error}
            onAdd={add.mutate}
          />
        )}
      </Stack>
    </SectionBox>
  )
}
