import type { Icon } from '@primer/octicons-react'
import { Button } from '@primer/react'
import styles from './toggle-button.module.css'

type ToggleButtonProps = {
  children: string
  leadingVisual: Icon
  isSelected: boolean
  onClick: () => void
}

export function ToggleButton({
  isSelected,
  ...buttonProps
}: ToggleButtonProps) {
  return (
    <Button
      variant="invisible"
      aria-pressed={isSelected}
      className={styles.toggleButton}
      {...buttonProps}
    />
  )
}
