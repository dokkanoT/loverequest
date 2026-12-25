import { Heading } from '@primer/react'
import type { ReactNode } from 'react'
import styles from './section-box.module.css'

type SectionBoxProps = {
  title: string
  note?: string
  className?: string
  children: ReactNode
}

export function SectionBox({
  title,
  note,
  className,
  children,
}: SectionBoxProps) {
  return (
    <section className={`${styles.box} ${className ?? ''}`}>
      <div className={styles.header}>
        <Heading as="h2" className={styles.title}>
          {title}
        </Heading>
        {note && <span className={styles.note}>{note}</span>}
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  )
}
