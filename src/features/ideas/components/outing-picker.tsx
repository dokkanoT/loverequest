import {
  Banner,
  Button,
  FormControl,
  Link as PrimerLink,
  Select,
  Spinner,
  Stack,
} from '@primer/react'
import Link from 'next/link'
import { type SubmitEvent, useState } from 'react'
import { formatHeldOn } from '@/domain/format-held-on'
import { useAddIdeaToOuting } from '@/features/ideas/hooks/use-add-idea-to-outing'
import type { Idea } from '@/features/ideas/hooks/use-ideas'
import { useOutings } from '@/features/outings/hooks/use-outings'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'

type OutingPickerProps = { idea: Idea; onClose: () => void }

export function OutingPicker({ idea, onClose }: OutingPickerProps) {
  // 送り直しで二重に足さないよう、流れの行のidは、開いたときに1回だけ作る。
  const [stopId] = useState(() => crypto.randomUUID())
  const { data: outings, error: loadError } = useOutings()
  const { mutate, isPending, error: addError } = useAddIdeaToOuting(idea.number)
  const drafts = outings?.filter(({ status }) => status === 'draft')
  const error = addError ?? (outings ? null : loadError)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const number = Number(new FormData(event.currentTarget).get('outing'))
    const outing = drafts?.find((draft) => draft.number === number)
    if (outing && !isPending) {
      mutate({ outing, stopId }, { onSuccess: onClose })
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="condensed">
        {!outings && !loadError && <Spinner srText="読み込み中" />}
        {drafts?.length === 0 && (
          <span>
            計画中のデートがありません。
            <PrimerLink as={Link} href="/pulls/new" inline>
              新しいデートを作る
            </PrimerLink>
          </span>
        )}
        {drafts && drafts.length > 0 && (
          <FormControl>
            <FormControl.Label>
              「{idea.content}」を、どのデートに入れますか？
            </FormControl.Label>
            <Select block name="outing" className={formControlStyles.control}>
              {drafts.map(({ number, title, heldOn }) => (
                <Select.Option key={number} value={String(number)}>
                  {`#${number} ${title}(${heldOn ? formatHeldOn(heldOn) : '日にち未定'})`}
                </Select.Option>
              ))}
            </Select>
            <FormControl.Caption>流れの最後に足します</FormControl.Caption>
          </FormControl>
        )}
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        <Stack direction="horizontal" gap="condensed">
          {drafts && drafts.length > 0 && (
            <Button
              className={formControlStyles.control}
              type="submit"
              variant="primary"
              loading={isPending}
            >
              入れる
            </Button>
          )}
          <Button className={formControlStyles.control} onClick={onClose}>
            やめる
          </Button>
        </Stack>
      </Stack>
    </form>
  )
}
