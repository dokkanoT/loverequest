import { GitMergeIcon, GitPullRequestClosedIcon } from '@primer/octicons-react'
import { useState } from 'react'
import { MergeForm } from '@/features/outings/components/merge-form'
import { StatusButton } from '@/features/outings/components/status-button'
import type { StatusChange } from '@/features/outings/hooks/use-change-outing-status'
import { readToday } from '@/shared/read-today'

type DraftActionsProps = {
  heldOn: string | null
  isPending: boolean
  onChange: (change: StatusChange) => void
}

export function DraftActions({
  heldOn,
  isPending,
  onChange,
}: DraftActionsProps) {
  const [isAskingHeldOn, setIsAskingHeldOn] = useState(false)

  function handleMerge() {
    // 日にちが未定か、まだ先なら、行ってきた日を聞いてからMergeする。
    if (!heldOn || heldOn > readToday()) {
      setIsAskingHeldOn(true)
      return
    }

    onChange({ action: 'merge' })
  }

  if (isAskingHeldOn) {
    return (
      <MergeForm
        isPending={isPending}
        onSubmit={(askedHeldOn) =>
          onChange({ action: 'merge', heldOn: askedHeldOn })
        }
        onCancel={() => setIsAskingHeldOn(false)}
      />
    )
  }

  return (
    <>
      <StatusButton
        variant="primary"
        leadingVisual={GitMergeIcon}
        disabled={isPending}
        onClick={handleMerge}
        note="行ってきたらマージ"
      >
        Merge pull request
      </StatusButton>
      <StatusButton
        leadingVisual={GitPullRequestClosedIcon}
        disabled={isPending}
        onClick={() => onChange({ action: 'close' })}
        note="中止にする。あとで戻せる"
      >
        Close pull request
      </StatusButton>
    </>
  )
}
