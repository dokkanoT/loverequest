import { Banner, Button, FormControl, TextInput } from '@primer/react'
import { type SubmitEvent, useState } from 'react'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './add-form.module.css'

type NewItem = { id: string; content: string }

type AddFormProps = {
  label: string
  placeholder: string
  isPending: boolean
  error: Error | null
  onAdd: (item: NewItem, options: { onSuccess: () => void }) => void
}

// サーバーは同じidの2回目を無視する。書き直したのに無視されないよう、変えるたびに作り直す。
function createItem(content = ''): NewItem {
  return { id: crypto.randomUUID(), content }
}

export function AddForm({
  label,
  placeholder,
  isPending,
  error,
  onAdd,
}: AddFormProps) {
  const [item, setItem] = useState(() => createItem())

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = item.content.trim()
    if (content === '' || isPending) {
      return
    }

    onAdd({ ...item, content }, { onSuccess: () => setItem(createItem()) })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.inputRow}>
        <FormControl>
          <FormControl.Label visuallyHidden>{label}</FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            value={item.content}
            placeholder={placeholder}
            autoComplete="off"
            readOnly={isPending}
            onChange={(event) => setItem(createItem(event.target.value))}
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
