import { dvssItems, dvssLevels } from '@/domain/dvss'
import { ChoiceButton } from '@/features/outings/components/choice-button'
import { dvssItemLabels } from '@/features/outings/dvss-items'
import type { EditableRecord } from '@/features/outings/editable-record'
import styles from './dvss-fields.module.css'

type DvssFieldsProps = {
  record: EditableRecord
  onChange: (record: EditableRecord) => void
}

export function DvssFields({ record, onChange }: DvssFieldsProps) {
  return (
    <div className={styles.items}>
      {dvssItems.map(({ name, letter }) => {
        const labels = dvssItemLabels[name]

        return (
          <div key={name} className={styles.item}>
            <span>
              <span className={styles.letter}>{letter}</span> {labels.label}
            </span>
            {dvssLevels.map((level) => (
              <ChoiceButton
                key={level}
                aria-label={`${labels.label} ${labels[level]}`}
                isSelected={record[name] === level}
                // 選んだものをもう一度押すと、まだ決めていない状態に戻る。
                onClick={() =>
                  onChange({
                    ...record,
                    [name]: record[name] === level ? null : level,
                  })
                }
              >
                {labels[level]}
              </ChoiceButton>
            ))}
          </div>
        )
      })}
    </div>
  )
}
