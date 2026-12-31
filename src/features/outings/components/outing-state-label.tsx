import { StateLabel } from '@primer/react'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'

const statusLabels = {
  draft: { status: 'draft', text: 'Draft' },
  merged: { status: 'pullMerged', text: 'Merged' },
  closed: { status: 'pullClosed', text: 'Closed' },
} as const

export function OutingStateLabel({
  outingStatus,
}: {
  outingStatus: OutingWithStops['status']
}) {
  const { status, text } = statusLabels[outingStatus]

  return <StateLabel status={status}>{text}</StateLabel>
}
