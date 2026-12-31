'use client'

import { CheckIcon, IssueOpenedIcon } from '@primer/octicons-react'
import { Spinner, Stack } from '@primer/react'
import { useState } from 'react'
import { IdeaList } from '@/features/ideas/components/idea-list'
import { useIdeas } from '@/features/ideas/hooks/use-ideas'
import { ideaKinds } from '@/features/ideas/idea-kinds'
import { LoadErrorBanner } from '@/shared/load-error-banner'
import { ToggleButton } from '@/shared/toggle-button'
import styles from './idea-browser.module.css'

export function IdeaBrowser() {
  const { data: ideas, isError, refetch } = useIdeas()
  const [isShowingClosed, setIsShowingClosed] = useState(false)

  // 読み直しに失敗しても、前に読み込めたものは出したままにする。
  if (!ideas) {
    return isError ? (
      <LoadErrorBanner
        title="Issuesを読み込めませんでした"
        onRetry={() => refetch()}
      />
    ) : (
      <Spinner srText="読み込み中" />
    )
  }

  const openIdeas = ideas.filter((idea) => idea.closedAt === null)
  const closedIdeas = ideas.filter((idea) => idea.closedAt !== null)
  const shownIdeas = isShowingClosed ? closedIdeas : openIdeas

  return (
    <Stack>
      <div className={styles.toggles}>
        <ToggleButton
          leadingVisual={IssueOpenedIcon}
          isSelected={!isShowingClosed}
          onClick={() => setIsShowingClosed(false)}
        >
          {`${openIdeas.length} Open`}
        </ToggleButton>
        <ToggleButton
          leadingVisual={CheckIcon}
          isSelected={isShowingClosed}
          onClick={() => setIsShowingClosed(true)}
        >
          {`${closedIdeas.length} Closed`}
        </ToggleButton>
      </div>
      <div className={styles.lists}>
        {ideaKinds.map((ideaKind) => (
          <IdeaList
            key={ideaKind.kind}
            ideaKind={ideaKind}
            ideas={shownIdeas.filter(({ kind }) => kind === ideaKind.kind)}
            isAddable={!isShowingClosed}
          />
        ))}
      </div>
    </Stack>
  )
}
