import { GitPullRequestDraftIcon } from '@primer/octicons-react'
import { StatusButton } from '@/features/outings/components/status-button'

const notes = {
  merged: '計画中に戻す。書いた記録は消えない',
  closed: '計画中に戻す',
}

type ReopenActionProps = {
  status: keyof typeof notes
  isPending: boolean
  onReopen: () => void
}

export function ReopenAction({
  status,
  isPending,
  onReopen,
}: ReopenActionProps) {
  return (
    <StatusButton
      leadingVisual={GitPullRequestDraftIcon}
      loading={isPending}
      onClick={onReopen}
      note={notes[status]}
    >
      Reopen pull request
    </StatusButton>
  )
}
