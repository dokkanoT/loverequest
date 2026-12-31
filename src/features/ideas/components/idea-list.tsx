import { Heading, Label } from '@primer/react'
import { useId } from 'react'
import { AddIdeaForm } from '@/features/ideas/components/add-idea-form'
import { IdeaRow } from '@/features/ideas/components/idea-row'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import type { IdeaKind } from '@/features/ideas/idea-kinds'
import styles from './idea-list.module.css'

type IdeaListProps = { ideaKind: IdeaKind; ideas: Idea[]; isAddable: boolean }

export function IdeaList({ ideaKind, ideas, isAddable }: IdeaListProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className={styles.box}>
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
            <IdeaRow key={idea.id} idea={idea} />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>ありません</p>
      )}
      {isAddable && (
        <div className={styles.footer}>
          <AddIdeaForm ideaKind={ideaKind} />
        </div>
      )}
    </section>
  )
}
