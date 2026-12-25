'use client'

import { OutingForm } from '@/features/outings/components/outing-form'
import { OutingLoader } from '@/features/outings/components/outing-loader'
import { useOutingToEdit } from '@/features/outings/hooks/use-outing'
import { useUpdateOuting } from '@/features/outings/hooks/use-update-outing'

export function EditOutingForm({ number }: { number: string }) {
  const { data, error: loadError } = useOutingToEdit(number)
  const { mutate, isPending, error } = useUpdateOuting(number)

  return (
    <OutingLoader outing={data} error={loadError}>
      {(outing) => (
        <OutingForm
          initialInput={outing}
          submitLabel="保存"
          isPending={isPending}
          error={error}
          onSubmit={(input) => mutate(input)}
        />
      )}
    </OutingLoader>
  )
}
