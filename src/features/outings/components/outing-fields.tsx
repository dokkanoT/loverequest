import { Checkbox, FormControl, Textarea, TextInput } from '@primer/react'
import type { OutingInput } from '@/features/outings/read-outing-input'
import formControlStyles from '@/shared/form-control.module.css'

export function OutingFields({ initialInput }: { initialInput?: OutingInput }) {
  return (
    <>
      <FormControl required>
        <FormControl.Label>タイトル</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          name="title"
          defaultValue={initialInput?.title ?? ''}
          autoComplete="off"
        />
      </FormControl>
      <FormControl>
        <FormControl.Label>日にち</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          type="date"
          name="heldOn"
          defaultValue={initialInput?.heldOn ?? ''}
        />
        <FormControl.Caption>未定なら空のまま</FormControl.Caption>
      </FormControl>
      <FormControl>
        <FormControl.Label>場所</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          name="area"
          defaultValue={initialInput?.area ?? ''}
          autoComplete="off"
        />
      </FormControl>
      <FormControl>
        <FormControl.Label>集合</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          name="meeting"
          defaultValue={initialInput?.meeting ?? ''}
          autoComplete="off"
        />
        <FormControl.Caption>例：13:00 駅の改札</FormControl.Caption>
      </FormControl>
      <FormControl>
        <FormControl.Label>予算（円）</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          type="number"
          name="budgetYen"
          defaultValue={initialInput?.budgetYen ?? ''}
          inputMode="numeric"
          min={0}
        />
      </FormControl>
      <FormControl>
        <FormControl.Label>メモ</FormControl.Label>
        <Textarea
          block
          className={formControlStyles.control}
          name="description"
          defaultValue={initialInput?.description ?? ''}
          rows={4}
          resize="vertical"
        />
      </FormControl>
      <FormControl>
        <Checkbox name="isGroup" defaultChecked={initialInput?.isGroup} />
        <FormControl.Label>ほかの人も一緒</FormControl.Label>
      </FormControl>
    </>
  )
}
