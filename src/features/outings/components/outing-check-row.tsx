import { Button, Checkbox } from '@primer/react'
import { useId, useState } from 'react'
import { EditOutingCheckForm } from '@/features/outings/components/edit-outing-check-form'
import type { OutingCheck } from '@/features/outings/hooks/use-outing'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './outing-check-row.module.css'

type OutingCheckRowProps = {
  check: OutingCheck
  outingNumber: number
  isDisabled: boolean
  onToggle: () => void
}

function describeOrigin({ kind, sourceOutingNumber }: OutingCheck) {
  if (kind === 'todo') {
    return 'やること'
  }

  return sourceOutingNumber
    ? `前回からの対策 #${sourceOutingNumber}`
    : '前回からの対策'
}

export function OutingCheckRow({
  check,
  outingNumber,
  isDisabled,
  onToggle,
}: OutingCheckRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const checkboxId = useId()

  if (isEditing) {
    return (
      <li className={styles.row}>
        <EditOutingCheckForm
          check={check}
          outingNumber={outingNumber}
          onClose={() => setIsEditing(false)}
        />
      </li>
    )
  }

  return (
    <li className={`${styles.row} ${styles.closedRow}`}>
      <label
        htmlFor={checkboxId}
        className={`${styles.check} ${formControlStyles.control}`}
      >
        <Checkbox
          id={checkboxId}
          checked={check.completedAt !== null}
          disabled={isDisabled}
          onChange={onToggle}
        />
        <span className={styles.text}>
          <span>{check.content}</span>
          <span className={styles.origin}>{describeOrigin(check)}</span>
        </span>
      </label>
      <Button
        className={formControlStyles.control}
        aria-label={`編集: ${check.content}`}
        onClick={() => setIsEditing(true)}
      >
        編集
      </Button>
    </li>
  )
}
