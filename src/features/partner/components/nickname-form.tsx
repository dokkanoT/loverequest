import {
  Banner,
  Button,
  FormControl,
  Heading,
  Stack,
  TextInput,
} from '@primer/react'
import { type FormEvent, useState } from 'react'
import { useCreatePartner } from '@/features/partner/hooks/use-create-partner'
import { describeRequestError } from '@/shared/describe-request-error'
import formControlStyles from '@/shared/form-control.module.css'
import styles from './nickname-form.module.css'

export function NicknameForm() {
  // 送り直しても二重に登録しないよう、idは画面を開いたときに1回だけ作る。
  const [id] = useState(() => crypto.randomUUID())
  const { mutate, isPending, error } = useCreatePartner()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    mutate({ id, nickname: String(formData.get('nickname')) })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Stack>
        <Heading as="h1" variant="medium">
          だれとのデートを記録しますか？
        </Heading>
        {error && (
          <Banner
            variant="critical"
            title={describeRequestError(error)}
            role="alert"
          />
        )}
        <FormControl required>
          <FormControl.Label>相手の呼び名</FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            name="nickname"
            autoComplete="off"
          />
          <FormControl.Caption>
            本名は入れず、あだ名にしてください
          </FormControl.Caption>
        </FormControl>
        <Button
          block
          className={formControlStyles.control}
          type="submit"
          variant="primary"
          loading={isPending}
        >
          はじめる
        </Button>
      </Stack>
    </form>
  )
}
