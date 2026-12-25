'use client'

import { OutingLoader } from '@/features/outings/components/outing-loader'
import { StopsForm } from '@/features/outings/components/stops-form'
import { useOutingToEdit } from '@/features/outings/hooks/use-outing'
import { useReplaceStops } from '@/features/outings/hooks/use-replace-stops'

export function EditStopsForm({ number }: { number: string }) {
  const { data, error: loadError } = useOutingToEdit(number)
  const { mutate, isPending, error } = useReplaceStops(number)

  return (
    <OutingLoader outing={data} error={loadError}>
      {(outing) => (
        <StopsForm
          initialStops={outing.stops}
          isPending={isPending}
          error={error}
          onSubmit={(stops) => mutate(stops)}
        />
      )}
    </OutingLoader>
  )
}
