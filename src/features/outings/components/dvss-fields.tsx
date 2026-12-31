import { ChoiceButton } from '@/features/outings/components/choice-button'
import { dvssItems } from '@/features/outings/dvss-items'
import type { EditableRecord } from '@/features/outings/editable-record'
import styles from './dvss-fields.module.css'

const levels = ['N', 'L', 'H'] as const

type DvssFieldsProps = {
  record: EditableRecord
  onChange: (record: EditableRecord) => void
}

export function DvssFields({ record, onChange }: DvssFieldsProps) {
  return (
    <div className={styles.items}>
      {dvssItems.map(({ name, letter, label, ...levelLabels }) => (
        <div key={name} className={styles.item}>
          <span>
            <span className={styles.letter}>{letter}</span> {label}
          </span>
          {levels.map((level) => (
            <ChoiceButton
              key={level}
              aria-label={`${label} ${levelLabels[level]}`}
              isSelected={record[name] === level}
              // 選んだものをもう一度押すと、まだ決めていない状態に戻る。
              onClick={() =>
                onChange({
                  ...record,
                  [name]: record[name] === level ? null : level,
                })
              }
            >
              {levelLabels[level]}
            </ChoiceButton>
          ))}
        </div>
      ))}
    </div>
  )
}
