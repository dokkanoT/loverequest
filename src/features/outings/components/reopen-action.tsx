import { GitPullRequestDraftIcon } from '@primer/octicons-react'
import { Banner, Stack } from '@primer/react'
import { StatusBox } from '@/features/outings/components/status-box'
import { StatusButton } from '@/features/outings/components/status-button'
import { useChangeOutingStatus } from '@/features/outings/hooks/use-change-outing-status'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'

const notes = {
  merged: '計画中に戻す。書いた記録は消えない',
  closed: '計画中に戻す',
}

type ReopenActionProps = {
  number: OutingWithStops['number']
  status: keyof typeof notes
}

export function ReopenAction({ number, status }: ReopenActionProps) {
  const { mutate, isPending, error } = useChangeOutingStatus(number)

  return (
    <StatusBox>
      <Stack>
        <StatusButton
          leadingVisual={GitPullRequestDraftIcon}
          loading={isPending}
          onClick={() => mutate({ action: 'reopen' })}
          note={notes[status]}
        >
          Reopen pull request
        </StatusButton>
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
      </Stack>
    </StatusBox>
  )
}
