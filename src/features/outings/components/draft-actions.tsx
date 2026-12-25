import { GitMergeIcon, GitPullRequestClosedIcon } from '@primer/octicons-react'
import { Banner, Stack } from '@primer/react'
import { useState } from 'react'
import { MergeForm } from '@/features/outings/components/merge-form'
import { StatusBox } from '@/features/outings/components/status-box'
import { StatusButton } from '@/features/outings/components/status-button'
import { useChangeOutingStatus } from '@/features/outings/hooks/use-change-outing-status'
import type { OutingWithStops } from '@/features/outings/hooks/use-outing'
import { describeRequestError } from '@/shared/describe-request-error'
import { readToday } from '@/shared/read-today'

export function DraftActions({ outing }: { outing: OutingWithStops }) {
  const { mutate, isPending, error } = useChangeOutingStatus(outing.number)
  const [isAskingHeldOn, setIsAskingHeldOn] = useState(false)

  function handleMerge() {
    // 日にちが未定か、まだ先なら、行ってきた日を聞いてからMergeする。
    if (!outing.heldOn || outing.heldOn > readToday()) {
      setIsAskingHeldOn(true)
      return
    }

    mutate({ action: 'merge' })
  }

  return (
    <StatusBox>
      <Stack>
        {isAskingHeldOn ? (
          <MergeForm
            isPending={isPending}
            onSubmit={(heldOn) => mutate({ action: 'merge', heldOn })}
            onCancel={() => setIsAskingHeldOn(false)}
          />
        ) : (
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
              onClick={() => mutate({ action: 'close' })}
              note="中止にする。あとで戻せる"
            >
              Close pull request
            </StatusButton>
          </>
        )}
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
