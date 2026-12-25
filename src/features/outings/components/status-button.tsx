import { Button, type ButtonProps, Stack, Text } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'

type StatusButtonProps = ButtonProps & { note: string }

export function StatusButton({ note, ...buttonProps }: StatusButtonProps) {
  return (
    <Stack
      direction={{ narrow: 'vertical', regular: 'horizontal' }}
      gap="condensed"
      align={{ narrow: 'stretch', regular: 'center' }}
    >
      <Button className={formControlStyles.control} {...buttonProps} />
      <Text size="small">{note}</Text>
    </Stack>
  )
}
