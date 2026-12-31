import { Banner, Heading, Label } from '@primer/react'
import { useId, useRef } from 'react'
import { AddIdeaForm } from '@/features/ideas/components/add-idea-form'
import { IdeaRow } from '@/features/ideas/components/idea-row'
import { useEditIdea } from '@/features/ideas/hooks/use-edit-idea'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import type { IdeaKind } from '@/features/ideas/idea-kinds'
import { describeRequestError } from '@/shared/describe-request-error'
import styles from './idea-list.module.css'

type IdeaListProps = { ideaKind: IdeaKind; ideas: Idea[]; isAddable: boolean }

export function IdeaList({ ideaKind, ideas, isAddable }: IdeaListProps) {
  const headingId = useId()
  const listRef = useRef<HTMLElement>(null)
  const { mutate, isPending, variables, error } = useEditIdea()

  function toggleClosed({ number, closedAt }: Idea) {
    mutate(
      { number, changes: { isClosed: closedAt === null } },
      {
        // 押した行は消えるので、キーボードの位置がページの先頭に戻らないようにする。
        onSuccess: () => listRef.current?.focus({ preventScroll: true }),
      },
    )
  }

  return (
    <section
      ref={listRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={styles.box}
    >
      <div className={styles.header}>
        <Heading as="h2" id={headingId} className={styles.title}>
          {ideaKind.title}
        </Heading>
        <Label variant={ideaKind.labelVariant}>{ideaKind.label}</Label>
        <span className={styles.count}>{ideas.length}件</span>
      </div>
      {ideas.length > 0 ? (
        <ul className={styles.rows}>
          {ideas.map((idea) => (
            <IdeaRow
              key={idea.id}
              idea={idea}
              isPending={isPending && variables.number === idea.number}
              onToggle={() => toggleClosed(idea)}
            />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>ありません</p>
      )}
      {error && (
        <Banner
          variant="critical"
          title={describeRequestError(error)}
          role="alert"
        />
      )}
      {/* Closedを見て戻っても、書きかけの文字が消えないようにする。 */}
      <div className={styles.footer} hidden={!isAddable}>
        <AddIdeaForm ideaKind={ideaKind} />
      </div>
    </section>
  )
}
