import { Banner, Button, FormControl, TextInput } from '@primer/react'
import { type SubmitEvent, useState } from 'react'
import type { FactSection } from '@/features/readme/fact-sections'
import { useAddFact } from '@/features/readme/hooks/use-change-facts'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import { readToday } from '@/shared/read-today'
import styles from './add-fact-form.module.css'

// サーバーは同じidの2回目を無視する。書き直したのに無視されないよう、変えるたびに作り直す。
function createInput(content = '') {
  return { id: crypto.randomUUID(), content }
}

export function AddFactForm({ section }: { section: FactSection }) {
  const [input, setInput] = useState(() => createInput())
  const { mutate, isPending, error } = useAddFact()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = input.content.trim()
    if (content === '' || isPending) {
      return
    }

    mutate(
      {
        id: input.id,
        kind: section.kind,
        content,
        learnedOn: section.kind === 'unknown' ? null : readToday(),
      },
      { onSuccess: () => setInput(createInput()) },
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.inputRow}>
        <FormControl>
          <FormControl.Label visuallyHidden>
            {section.title}に足す
          </FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            value={input.content}
            placeholder={section.placeholder}
            autoComplete="off"
            readOnly={isPending}
            onChange={(event) => setInput(createInput(event.target.value))}
          />
        </FormControl>
        <Button
          className={formControlStyles.control}
          type="submit"
          loading={isPending}
        >
          Add
        </Button>
      </div>
      {error && (
        <Banner
          variant="critical"
          title={describeRequestError(error)}
          role="alert"
        />
      )}
    </form>
  )
}
