import { Button, FormControl, Stack, TextInput } from '@primer/react'
import { SectionBox } from '@/features/outings/components/section-box'
import type { EditableStop } from '@/features/outings/editable-stops'
import formControlStyles from '@/shared/form-control.module.css'

const fields = [
  { name: 'timeLabel', label: '時間', caption: '例：13:00、夕方' },
  { name: 'place', label: '場所' },
  { name: 'activity', label: 'すること' },
  { name: 'memo', label: 'メモ' },
] as const

type StopFieldsProps = {
  stop: EditableStop
  order: number
  isFirst: boolean
  isLast: boolean
  isPlaceMissing: boolean
  onChange: (stop: EditableStop) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
}

export function StopFields({
  stop,
  order,
  isFirst,
  isLast,
  isPlaceMissing,
  onChange,
  onMoveUp,
  onMoveDown,
  onRemove,
}: StopFieldsProps) {
  const title = `${order}番目`

  return (
    <SectionBox title={title}>
      <Stack>
        {fields.map(({ name, label, ...field }) => (
          <FormControl
            key={name}
            id={`${name}-${stop.id}`}
            required={name === 'place'}
          >
            <FormControl.Label>{label}</FormControl.Label>
            <TextInput
              block
              className={formControlStyles.control}
              value={stop[name]}
              autoComplete="off"
              onChange={(event) =>
                onChange({ ...stop, [name]: event.target.value })
              }
            />
            {'caption' in field && (
              <FormControl.Caption>{field.caption}</FormControl.Caption>
            )}
            {name === 'place' && isPlaceMissing && (
              <FormControl.Validation variant="error">
                場所を入れてください
              </FormControl.Validation>
            )}
          </FormControl>
        ))}
        <Stack direction="horizontal" gap="condensed">
          <Button
            className={formControlStyles.control}
            aria-label={`${title}を上へ`}
            disabled={isFirst}
            onClick={onMoveUp}
          >
            上へ
          </Button>
          <Button
            className={formControlStyles.control}
            aria-label={`${title}を下へ`}
            disabled={isLast}
            onClick={onMoveDown}
          >
            下へ
          </Button>
          <Button
            className={formControlStyles.control}
            variant="danger"
            aria-label={`${title}を削除`}
            onClick={onRemove}
          >
            削除
          </Button>
        </Stack>
      </Stack>
    </SectionBox>
  )
}
