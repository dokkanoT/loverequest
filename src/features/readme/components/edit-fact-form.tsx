import {
  Banner,
  Button,
  ConfirmationDialog,
  FormControl,
  Stack,
  TextInput,
} from '@primer/react'
import { type SubmitEvent, useState } from 'react'
import type { Fact } from '@/features/partner/hooks/use-partner'
import { type KnownKind, knownKinds } from '@/features/readme/fact-sections'
import {
  useEditFact,
  useRemoveFact,
} from '@/features/readme/hooks/use-change-facts'
import { ChoiceButton } from '@/shared/choice-button'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import { readToday } from '@/shared/read-today'
import styles from './edit-fact-form.module.css'

type EditFactFormProps = {
  fact: Fact
  // 「まだ知らないこと」が分かって、種類から選び直すとき。
  isAnswering?: boolean
  onClose: () => void
}

export function EditFactForm({
  fact,
  isAnswering = false,
  onClose,
}: EditFactFormProps) {
  const [content, setContent] = useState(fact.content)
  const [kind, setKind] = useState<KnownKind>(
    fact.kind === 'unknown' ? 'like' : fact.kind,
  )
  const [learnedOn, setLearnedOn] = useState(
    isAnswering ? readToday() : (fact.learnedOn ?? ''),
  )
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false)
  const edit = useEditFact(fact.id)
  const remove = useRemoveFact(fact.id)
  const isPending = edit.isPending || remove.isPending
  const error = edit.error ?? remove.error
  const isKnown = isAnswering || fact.kind !== 'unknown'
  const hasSourceOuting = fact.sourceOutingNumber !== null

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (content.trim() === '' || isPending) {
      return
    }

    edit.mutate(
      {
        content: content.trim(),
        ...(isKnown && { kind }),
        ...(isKnown && !hasSourceOuting && { learnedOn: learnedOn || null }),
      },
      { onSuccess: onClose },
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Stack>
        {isKnown && (
          <div className={styles.kinds}>
            {knownKinds.map((known) => (
              <ChoiceButton
                key={known.kind}
                isSelected={known.kind === kind}
                onClick={() => setKind(known.kind)}
              >
                {known.label}
              </ChoiceButton>
            ))}
          </div>
        )}
        <FormControl required>
          <FormControl.Label>内容</FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            value={content}
            autoComplete="off"
            onChange={(event) => setContent(event.target.value)}
          />
        </FormControl>
        {isKnown &&
          (hasSourceOuting ? (
            <span className={styles.muted}>
              日にちは、デート #{fact.sourceOutingNumber} に合わせます
            </span>
          ) : (
            <FormControl>
              <FormControl.Label>知った日</FormControl.Label>
              <TextInput
                block
                className={formControlStyles.control}
                type="date"
                value={learnedOn}
                onChange={(event) => setLearnedOn(event.target.value)}
              />
            </FormControl>
          ))}
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        <Stack direction="horizontal" gap="condensed">
          <Button
            className={formControlStyles.control}
            type="submit"
            variant="primary"
            loading={edit.isPending}
          >
            保存
          </Button>
          <Button className={formControlStyles.control} onClick={onClose}>
            やめる
          </Button>
          {!isAnswering && (
            <Button
              className={formControlStyles.control}
              variant="danger"
              loading={remove.isPending}
              onClick={() => setIsConfirmingRemoval(true)}
            >
              削除
            </Button>
          )}
        </Stack>
      </Stack>
      {isConfirmingRemoval && (
        <ConfirmationDialog
          title="この項目を削除しますか？"
          confirmButtonContent="削除する"
          confirmButtonType="danger"
          cancelButtonContent="やめる"
          onClose={(gesture) => {
            setIsConfirmingRemoval(false)
            if (gesture === 'confirm') {
              remove.mutate()
            }
          }}
        >
          「{fact.content}」を削除します。元には戻せません。
        </ConfirmationDialog>
      )}
    </form>
  )
}
