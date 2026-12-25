import { Checkbox, FormControl, Textarea, TextInput } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'

export function OutingFields() {
  return (
    <>
      <FormControl required>
        <FormControl.Label>タイトル</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          name="title"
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
        />
        <FormControl.Caption>未定なら空のまま</FormControl.Caption>
      </FormControl>
      <FormControl>
        <FormControl.Label>場所</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          name="area"
          autoComplete="off"
        />
      </FormControl>
      <FormControl>
        <FormControl.Label>集合</FormControl.Label>
        <TextInput
          block
          className={formControlStyles.control}
          name="meeting"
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
          rows={4}
          resize="vertical"
        />
      </FormControl>
      <FormControl>
        <Checkbox name="isGroup" />
        <FormControl.Label>ほかの人も一緒</FormControl.Label>
      </FormControl>
    </>
  )
}
