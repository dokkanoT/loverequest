import { Banner, Button, FormControl, Stack, TextInput } from '@primer/react'
import { type SubmitEvent, useState } from 'react'
import {
  useEditOutingCheck,
  useRemoveOutingCheck,
} from '@/features/outings/hooks/use-change-outing-checks'
import type { OutingCheck } from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import { RemoveButton } from '@/shared/remove-button'

type EditOutingCheckFormProps = {
  check: OutingCheck
  outingNumber: number
  onClose: () => void
}

export function EditOutingCheckForm({
  check,
  outingNumber,
  onClose,
}: EditOutingCheckFormProps) {
  const [content, setContent] = useState(check.content)
  const edit = useEditOutingCheck(outingNumber)
  const remove = useRemoveOutingCheck(outingNumber, check.id)
  const isPending = edit.isPending || remove.isPending
  const error = edit.error ?? remove.error

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (content.trim() === '' || isPending) {
      return
    }

    edit.mutate(
      { check, changes: { content: content.trim() } },
      { onSuccess: onClose },
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="condensed">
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
          <RemoveButton
            isPending={remove.isPending}
            onRemove={() => remove.mutate()}
          >
            「{check.content}」を削除します。
            {check.kind === 'carryover' &&
              'ほかの計画中のデートと、元のデートの1行メモからも消えます。'}
            元には戻せません。
          </RemoveButton>
        </Stack>
      </Stack>
    </form>
  )
}
