import { Button } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './choice-button.module.css'

type ChoiceButtonProps = {
  children: string
  isSelected: boolean
  'aria-label'?: string
  onClick: () => void
}

export function ChoiceButton({
  isSelected,
  ...buttonProps
}: ChoiceButtonProps) {
  return (
    <Button
      block
      className={`${formControlStyles.control} ${styles.choice}`}
      aria-pressed={isSelected}
      {...buttonProps}
    />
  )
}
