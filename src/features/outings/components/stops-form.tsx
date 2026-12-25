import { PlusIcon } from '@primer/octicons-react'
import { Banner, Button, Stack } from '@primer/react'
import { type FormEvent, useState } from 'react'
import { StopFields } from '@/features/outings/components/stop-fields'
import {
  createEditableStop,
  isPlaceMissing,
  moveStop,
  toEditableStop,
  toStop,
} from '@/features/outings/editable-stops'
import type { Stop } from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'

type StopsFormProps = {
  initialStops: Stop[]
  isPending: boolean
  error: Error | null
  onSubmit: (stops: Stop[]) => void
}

export function StopsForm({
  initialStops,
  isPending,
  error,
  onSubmit,
}: StopsFormProps) {
  const [stops, setStops] = useState(() => initialStops.map(toEditableStop))
  const [hasTriedToSave, setHasTriedToSave] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasTriedToSave(true)

    // Primerのrequiredは送信を止めない。流れは欄が多いので、どこが空かを見せて、そこへ移す。
    const incompleteStop = stops.find(isPlaceMissing)
    if (incompleteStop) {
      document.getElementById(`place-${incompleteStop.id}`)?.focus()
      return
    }

    onSubmit(stops.map(toStop))
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        {stops.map((stop, index) => (
          <StopFields
            key={stop.id}
            stop={stop}
            order={index + 1}
            isFirst={index === 0}
            isLast={index === stops.length - 1}
            isPlaceMissing={hasTriedToSave && isPlaceMissing(stop)}
            onChange={(changedStop) => setStops(stops.with(index, changedStop))}
            onMoveUp={() => setStops(moveStop(stops, index, index - 1))}
            onMoveDown={() => setStops(moveStop(stops, index, index + 1))}
            onRemove={() => setStops(stops.toSpliced(index, 1))}
          />
        ))}
        <Button
          block
          className={formControlStyles.control}
          leadingVisual={PlusIcon}
          onClick={() => setStops([...stops, createEditableStop()])}
        >
          流れを追加
        </Button>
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
          保存
        </Button>
      </Stack>
    </form>
  )
}
