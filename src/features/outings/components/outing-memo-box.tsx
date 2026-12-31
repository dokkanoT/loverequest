import { Banner, Button, FormControl, Stack, TextInput } from '@primer/react'
import type { SubmitEvent } from 'react'
import { ChoiceButton } from '@/features/outings/components/choice-button'
import { SectionBox } from '@/features/outings/components/section-box'
import { useAddOutingMemo } from '@/features/outings/hooks/use-add-outing-memo'
import type { OutingMemo } from '@/features/outings/hooks/use-outing'
import {
  createMemo,
  memoKinds,
  type NewMemo,
} from '@/features/outings/outing-memo-kinds'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './outing-memo-box.module.css'

type OutingMemoBoxProps = {
  number: number
  memos: OutingMemo[]
  memo: NewMemo
  isMemoLeft: boolean
  onChange: (memo: NewMemo) => void
}

export function OutingMemoBox({
  number,
  memos,
  memo,
  isMemoLeft,
  onChange,
}: OutingMemoBoxProps) {
  const { mutate, isPending, error } = useAddOutingMemo(number)
  const destination = memoKinds.find(
    ({ kind }) => kind === memo.kind,
  )?.destination

  function handleKindChange(kind: NewMemo['kind']) {
    // 送り直しで二重に入らないよう、同じ種類ならidを変えない。送っている間に変えた種類は、送り終わると戻ってしまう。
    if (kind !== memo.kind && !isPending) {
      onChange(createMemo(kind, memo.content))
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = memo.content.trim()
    if (content === '' || isPending) {
      return
    }

    mutate(
      { ...memo, content },
      { onSuccess: () => onChange(createMemo(memo.kind)) },
    )
  }

  return (
    <SectionBox title="コミットする" note="思い出した順でOK">
      <Stack>
        <form onSubmit={handleSubmit}>
          <Stack gap="condensed">
            <div className={styles.kinds}>
              {memoKinds.map(({ kind, label }) => (
                <ChoiceButton
                  key={kind}
                  isSelected={kind === memo.kind}
                  onClick={() => handleKindChange(kind)}
                >
                  {label}
                </ChoiceButton>
              ))}
            </div>
            <div className={styles.inputRow}>
              <FormControl id="memo-content">
                <FormControl.Label visuallyHidden>1行メモ</FormControl.Label>
                <TextInput
                  block
                  className={formControlStyles.control}
                  value={memo.content}
                  placeholder="例：ペンギン"
                  autoComplete="off"
                  readOnly={isPending}
                  onChange={(event) =>
                    onChange(createMemo(memo.kind, event.target.value))
                  }
                />
                {isMemoLeft && (
                  <FormControl.Validation variant="error">
                    先にCommitするか、消してください
                  </FormControl.Validation>
                )}
              </FormControl>
              <Button
                className={formControlStyles.control}
                type="submit"
                variant="primary"
                loading={isPending}
              >
                Commit
              </Button>
            </div>
            <span className={styles.destination}>→ {destination} に入る</span>
          </Stack>
        </form>
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        {memos.length > 0 && (
          <ul className={styles.memos} aria-label="コミットした1行メモ">
            {memos.map(({ id, kind, content }) => (
              <li key={id} className={styles.memo}>
                <span className={styles.tag}>
                  {memoKinds.find((memoKind) => memoKind.kind === kind)?.tag}
                </span>
                <span className={styles.content}>{content}</span>
              </li>
            ))}
          </ul>
        )}
      </Stack>
    </SectionBox>
  )
}
