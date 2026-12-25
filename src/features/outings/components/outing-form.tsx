import { Banner, Button, Stack } from '@primer/react'
import type { FormEvent } from 'react'
import { OutingFields } from '@/features/outings/components/outing-fields'
import {
  type OutingInput,
  readOutingInput,
} from '@/features/outings/read-outing-input'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'

type OutingFormProps = {
  initialInput?: OutingInput
  submitLabel: string
  isPending: boolean
  error: Error | null
  onSubmit: (input: OutingInput) => void
}

export function OutingForm({
  initialInput,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: OutingFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(readOutingInput(new FormData(event.currentTarget)))
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <OutingFields initialInput={initialInput} />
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
          {submitLabel}
        </Button>
      </Stack>
    </form>
  )
}
