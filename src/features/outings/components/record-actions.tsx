import { Button, Text } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'

type RecordActionsProps = {
  isMerged: boolean
  isSubmitted: boolean
  isPending: boolean
}

export function RecordActions({
  isMerged,
  isSubmitted,
  isPending,
}: RecordActionsProps) {
  if (isSubmitted) {
    return (
      <Button
        block
        className={formControlStyles.control}
        type="submit"
        variant="primary"
        loading={isPending}
      >
        保存
      </Button>
    )
  }

  // 入力欄でEnterを押すと、先にあるボタンが押される。うっかり確定しないよう、下書きを先に置く。
  return (
    <>
      <Button
        block
        className={formControlStyles.control}
        type="submit"
        disabled={isPending}
      >
        下書きを保存
      </Button>
      {isMerged ? (
        <Button
          block
          className={formControlStyles.control}
          type="submit"
          value="submit"
          variant="primary"
          disabled={isPending}
        >
          Submit review
        </Button>
      ) : (
        <Text size="small">Mergeすると、Submit reviewで確定できます</Text>
      )}
    </>
  )
}
