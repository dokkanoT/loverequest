import { Button, ConfirmationDialog } from '@primer/react'
import { type ReactNode, useState } from 'react'
import formControlStyles from '@/shared/form-control.module.css'

type RemoveButtonProps = {
  // 確かめるときに出す説明。
  children: ReactNode
  isPending: boolean
  onRemove: () => void
}

export function RemoveButton({
  children,
  isPending,
  onRemove,
}: RemoveButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <>
      <Button
        className={formControlStyles.control}
        variant="danger"
        loading={isPending}
        onClick={() => setIsConfirming(true)}
      >
        削除
      </Button>
      {isConfirming && (
        <ConfirmationDialog
          title="この項目を削除しますか？"
          confirmButtonContent="削除する"
          confirmButtonType="danger"
          cancelButtonContent="やめる"
          onClose={(gesture) => {
            setIsConfirming(false)
            if (gesture === 'confirm') {
              onRemove()
            }
          }}
        >
          {children}
        </ConfirmationDialog>
      )}
    </>
  )
}
