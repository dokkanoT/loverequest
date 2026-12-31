import { Banner, Button, FormControl, Stack, TextInput } from '@primer/react'
import { type SubmitEvent, useState } from 'react'
import { useEditIdea } from '@/features/ideas/hooks/use-edit-idea'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'

type EditIdeaFormProps = { idea: Idea; onClose: () => void }

export function EditIdeaForm({ idea, onClose }: EditIdeaFormProps) {
  const [content, setContent] = useState(idea.content)
  const { mutate, isPending, error } = useEditIdea()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (content.trim() === '' || isPending) {
      return
    }

    mutate(
      { number: idea.number, changes: { content: content.trim() } },
      { onSuccess: onClose },
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="condensed">
        <FormControl required>
          <FormControl.Label>#{idea.number} の内容</FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            value={content}
            autoComplete="off"
            onChange={(event) => setContent(event.target.value)}
          />
        </FormControl>
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        <Stack direction="horizontal" gap="condensed">
          <Button
            className={formControlStyles.control}
            type="submit"
            variant="primary"
            loading={isPending}
          >
            保存
          </Button>
          <Button className={formControlStyles.control} onClick={onClose}>
            やめる
          </Button>
        </Stack>
      </Stack>
    </form>
  )
}
