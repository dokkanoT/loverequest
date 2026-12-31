import { Button, Checkbox, FormControl } from '@primer/react'
import { useState } from 'react'
import type { Fact } from '@/features/partner/hooks/use-partner'
import { EditFactForm } from '@/features/readme/components/edit-fact-form'
import { FactContent } from '@/features/readme/components/fact-content'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './fact-item.module.css'

type FactItemProps = { fact: Fact; isEditing: boolean }

export function FactItem({ fact, isEditing }: FactItemProps) {
  const [openForm, setOpenForm] = useState<'edit' | 'answer' | null>(null)
  const isAnswerable = fact.kind === 'unknown' && !isEditing

  if (openForm === 'edit' && isEditing) {
    return (
      <li>
        <EditFactForm fact={fact} onClose={() => setOpenForm(null)} />
      </li>
    )
  }

  if (isAnswerable) {
    const isAnswering = openForm === 'answer'

    return (
      <li>
        <FormControl className={styles.question}>
          <Checkbox
            checked={isAnswering}
            onChange={() => setOpenForm(isAnswering ? null : 'answer')}
          />
          <FormControl.Label>{fact.content}</FormControl.Label>
        </FormControl>
        {isAnswering && (
          <EditFactForm
            fact={fact}
            isAnswering
            onClose={() => setOpenForm(null)}
          />
        )}
      </li>
    )
  }

  return (
    <li className={isEditing ? styles.editable : undefined}>
      <FactContent fact={fact} />
      {isEditing && (
        <Button
          className={formControlStyles.control}
          aria-label={`「${fact.content}」を編集`}
          onClick={() => setOpenForm('edit')}
        >
          編集
        </Button>
      )}
    </li>
  )
}
