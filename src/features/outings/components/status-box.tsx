import type { ReactNode } from 'react'
import styles from './status-box.module.css'

export function StatusBox({ children }: { children: ReactNode }) {
  return (
    <section className={styles.box} aria-label="状態の変更">
      {children}
    </section>
  )
}
