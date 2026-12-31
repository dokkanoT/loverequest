import { Label, ProgressBar } from '@primer/react'
import { calculateDvss, type DvssDraftValues } from '@/domain/dvss'
import { dvssSeverityColors } from '@/features/outings/dvss-severity-colors'
import styles from './dvss-score.module.css'

export function DvssScore({ values }: { values: DvssDraftValues }) {
  const dvss = calculateDvss(values)
  const colors = dvssSeverityColors[dvss?.severity ?? 'None']

  // 点数が出たときに下のボタンが動くと押し間違えるので、出る前から同じ行の数にしておく。
  return (
    <div className={styles.score}>
      <div role="status" className={styles.result}>
        <span className={styles.number}>{dvss?.score.toFixed(1) ?? '—'}</span>
        {dvss && (
          <Label size="large" variant={colors.label}>
            {dvss.severity}
          </Label>
        )}
      </div>
      <ProgressBar
        aria-hidden="true"
        progress={dvss ? dvss.score * 10 : 0}
        bg={colors.bar}
      />
      <span className={dvss ? styles.vector : styles.note}>
        {dvss?.vector ?? '6つ全部を選ぶと、点数が出ます'}
      </span>
    </div>
  )
}
