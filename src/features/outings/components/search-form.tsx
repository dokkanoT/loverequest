import { SearchIcon } from '@primer/octicons-react'
import { TextInput } from '@primer/react'
import formControlStyles from '@/shared/form-control.module.css'

type SearchFormProps = {
  input: string
  onChange: (input: string) => void
  onSubmit: () => void
}

export function SearchForm({ input, onChange, onSubmit }: SearchFormProps) {
  return (
    <search>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <TextInput
          block
          className={formControlStyles.control}
          type="search"
          enterKeyHint="search"
          autoCapitalize="none"
          autoComplete="off"
          maxLength={200}
          leadingVisual={SearchIcon}
          aria-label="デートを検索"
          placeholder="is:merged score:>=7.0"
          value={input}
          onChange={(event) => onChange(event.target.value)}
        />
      </form>
    </search>
  )
}
