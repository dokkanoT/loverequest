import { Heading } from '@primer/react'
import { useId } from 'react'
import type { Fact } from '@/features/partner/hooks/use-partner'
import { AddFactForm } from '@/features/readme/components/add-fact-form'
import { FactItem } from '@/features/readme/components/fact-item'
import type { FactSection } from '@/features/readme/fact-sections'
import styles from './fact-list.module.css'

type FactListProps = {
  section: FactSection
  facts: Fact[]
  isEditing: boolean
}

export function FactList({ section, facts, isEditing }: FactListProps) {
  const headingId = useId()
  // 編集中は、項目ごとにボタンと入力欄が出るので、1行に1つずつ並べる。
  const isWrapped =
    !isEditing && (section.kind === 'like' || section.kind === 'dislike')

  return (
    <section aria-labelledby={headingId}>
      <div className={styles.header}>
        <Heading as="h2" variant="medium" id={headingId}>
          {section.title}
        </Heading>
        <span className={styles.muted}>＝{section.note}</span>
      </div>
      {facts.length === 0 ? (
        <p className={styles.muted}>まだありません</p>
      ) : (
        <ul className={isWrapped ? styles.wrappedItems : styles.items}>
          {facts.map((fact) => (
            <FactItem key={fact.id} fact={fact} isEditing={isEditing} />
          ))}
        </ul>
      )}
      {isEditing && (
        <div className={styles.form}>
          <AddFactForm section={section} />
        </div>
      )}
    </section>
  )
}
