import { Button, FormControl, Stack, TextInput } from '@primer/react'
import type { FormEvent } from 'react'
import formControlStyles from '@/shared/form-control.module.css'
import { readToday } from '@/shared/read-today'

type MergeFormProps = {
  isPending: boolean
  onSubmit: (heldOn: string) => void
  onCancel: () => void
}

export function MergeForm({ isPending, onSubmit, onCancel }: MergeFormProps) {
  const today = readToday()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const heldOn = new FormData(event.currentTarget).get('heldOn')
    // 日付を消したまま押したときは、今日にする。最初に今日を入れているため。
    onSubmit(String(heldOn || today))
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <FormControl>
          <FormControl.Label>行ってきた日</FormControl.Label>
          <TextInput
            block
            autoFocus
            className={formControlStyles.control}
            type="date"
            name="heldOn"
            defaultValue={today}
            max={today}
          />
          <FormControl.Caption>
            日にちが未定か、まだ先なので、行ってきた日に直します
          </FormControl.Caption>
        </FormControl>
        <Stack direction="horizontal" gap="condensed">
          <Button
            className={formControlStyles.control}
            type="submit"
            variant="primary"
            loading={isPending}
          >
            この日にちでMerge
          </Button>
          <Button className={formControlStyles.control} onClick={onCancel}>
            やめる
          </Button>
        </Stack>
      </Stack>
    </form>
  )
}
