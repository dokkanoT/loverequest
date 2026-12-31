import { useAddIdea } from '@/features/ideas/hooks/use-add-idea'
import type { IdeaKind } from '@/features/ideas/idea-kinds'
import { AddForm } from '@/shared/add-form'

export function AddIdeaForm({ ideaKind }: { ideaKind: IdeaKind }) {
  const { mutate, isPending, error } = useAddIdea()
  const { kind, title, placeholder } = ideaKind

  return (
    <AddForm
      label={`${title}を足す`}
      placeholder={placeholder}
      isPending={isPending}
      error={error}
      onAdd={(item, options) => mutate({ ...item, kind }, options)}
    />
  )
}
