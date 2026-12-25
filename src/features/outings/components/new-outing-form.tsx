'use client'

import { Banner, Button, Stack } from '@primer/react'
import { type FormEvent, useState } from 'react'
import { OutingFields } from '@/features/outings/components/outing-fields'
import { useCreateOuting } from '@/features/outings/hooks/use-create-outing'
import { readOutingInput } from '@/features/outings/read-outing-input'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'

export function NewOutingForm() {
  // 送り直しても二重に登録しないよう、idは画面を開いたときに1回だけ作る。
  const [id] = useState(() => crypto.randomUUID())
  const { mutate, isPending, error } = useCreateOuting()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutate({ id, ...readOutingInput(new FormData(event.currentTarget)) })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <OutingFields />
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        <Button
          block
          className={formControlStyles.control}
          type="submit"
          variant="primary"
          loading={isPending}
        >
          Draftを作る
        </Button>
      </Stack>
    </form>
  )
}
