import type { Fact } from '@/features/partner/hooks/use-partner'
import styles from './fact-content.module.css'

export function FactContent({ fact }: { fact: Fact }) {
  switch (fact.kind) {
    case 'like':
      return (
        <span className={styles.chip}>
          <span className={styles.like} aria-hidden>
            +
          </span>
          {fact.content}
        </span>
      )
    case 'dislike':
      return (
        <span className={styles.chip}>
          <span className={styles.dislike} aria-hidden>
            -
          </span>
          {fact.content}
        </span>
      )
    case 'note':
      return (
        <span className={styles.note}>
          <span className={styles.learnedOn}>
            {fact.learnedOn ?? '日付なし'}
          </span>
          <span>{fact.content}</span>
        </span>
      )
    case 'unknown':
      return <span className={styles.unknown}>{fact.content}</span>
  }
}
