import type { ReactNode } from 'react'
import { OutingRow } from '@/features/outings/components/outing-row'
import type { Outing } from '@/features/outings/hooks/use-outings'
import styles from './outing-table.module.css'

type OutingTableProps = {
  header: ReactNode
  outings: Outing[]
  emptyMessage: string
}

export function OutingTable({
  header,
  outings,
  emptyMessage,
}: OutingTableProps) {
  return (
    <div className={styles.box}>
      <div className={styles.header}>{header}</div>
      <div className={styles.columnNames} aria-hidden="true">
        <span className={styles.titleColumnName}>デート</span>
        <span>日にち</span>
        <span>場所</span>
        <span className={styles.yenColumnName}>金額</span>
        <span className={styles.dvssColumnName}>DVSS</span>
      </div>
      {outings.length > 0 ? (
        <ul className={styles.rows}>
          {outings.map((outing) => (
            <OutingRow key={outing.id} outing={outing} />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>{emptyMessage}</p>
      )}
    </div>
  )
}
