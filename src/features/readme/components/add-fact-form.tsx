import type { FactSection } from '@/features/readme/fact-sections'
import { useAddFact } from '@/features/readme/hooks/use-change-facts'
import { AddForm } from '@/shared/add-form'
import { readToday } from '@/shared/read-today'

export function AddFactForm({ section }: { section: FactSection }) {
  const { mutate, isPending, error } = useAddFact()
  const { kind, title, placeholder } = section

  return (
    <AddForm
      label={`${title}に足す`}
      placeholder={placeholder}
      isPending={isPending}
      error={error}
      onAdd={(item, options) =>
        mutate(
          {
            ...item,
            kind,
            learnedOn: kind === 'unknown' ? null : readToday(),
          },
          options,
        )
      }
    />
  )
}
