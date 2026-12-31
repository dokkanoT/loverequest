import { Checkbox } from '@primer/react'
import { useId } from 'react'
import type { OutingCheck } from '@/features/outings/hooks/use-outing'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './outing-check-row.module.css'

type OutingCheckRowProps = {
  check: OutingCheck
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
  isDisabled,
  onToggle,
}: OutingCheckRowProps) {
  const checkboxId = useId()

  return (
    <li className={styles.row}>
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
    </li>
  )
}
