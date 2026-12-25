'use client'

import { useState } from 'react'
import { OutingForm } from '@/features/outings/components/outing-form'
import { useCreateOuting } from '@/features/outings/hooks/use-create-outing'

export function NewOutingForm() {
  // 送り直しても二重に登録しないよう、idは画面を開いたときに1回だけ作る。
  const [id] = useState(() => crypto.randomUUID())
  const { mutate, isPending, error } = useCreateOuting()

  return (
    <OutingForm
      submitLabel="Draftを作る"
      isPending={isPending}
      error={error}
      onSubmit={(input) => mutate({ id, ...input })}
    />
  )
}
