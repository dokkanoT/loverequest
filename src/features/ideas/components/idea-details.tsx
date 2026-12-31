import { Link as PrimerLink } from '@primer/react'
import Link from 'next/link'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import styles from './idea-details.module.css'

function describeUsedOuting({ usedOuting, closedAt }: Idea) {
  if (usedOuting?.status === 'draft') {
    return 'に入れた'
  }

  // 流れから外したままMergeした場所は開いたままなので、行ったことにしない。
  return usedOuting?.status === 'merged' && closedAt ? 'で行った' : null
}

export function IdeaDetails({ idea }: { idea: Idea }) {
  const { number, sourceOuting, usedOuting } = idea
  const usedOutingNote = describeUsedOuting(idea)

  return (
    <span className={styles.details}>
      #{number}
      {sourceOuting && ` ${sourceOuting.title}で話に出た`}
      {usedOuting && usedOutingNote && (
        <>
          {'・'}
          <PrimerLink as={Link} href={`/pulls/${usedOuting.number}`} inline>
            #{usedOuting.number} {usedOuting.title}
          </PrimerLink>
          {usedOutingNote}
        </>
      )}
    </span>
  )
}
