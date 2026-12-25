'use client'

import {
  Banner,
  Button,
  FormControl,
  Heading,
  Stack,
  TextInput,
} from '@primer/react'
import { type FormEvent, useState } from 'react'
import { type LoginMode, useLogin } from '@/features/login/hooks/use-login'
import formControlStyles from '@/shared/form-control.module.css'

const labels = {
  signIn: { submit: 'ログイン', switchMode: 'はじめて使うので、登録する' },
  signUp: { submit: '登録', switchMode: '登録は済んでいるので、ログインする' },
}

export function LoginForm() {
  const [mode, setMode] = useState<LoginMode>('signIn')
  const { submit, isSubmitting, errorMessage, clearError } = useLogin()
  const isSignUp = mode === 'signUp'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    submit(mode, {
      email: String(formData.get('email')),
      password: String(formData.get('password')),
    })
  }

  function switchMode() {
    setMode(isSignUp ? 'signIn' : 'signUp')
    clearError()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <Heading as="h1">{labels[mode].submit}</Heading>
        {errorMessage && (
          <Banner variant="critical" title={errorMessage} role="alert" />
        )}
        <FormControl required>
          <FormControl.Label>メールアドレス</FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            type="email"
            name="email"
            autoComplete="username"
          />
        </FormControl>
        <FormControl required>
          <FormControl.Label>パスワード</FormControl.Label>
          <TextInput
            block
            className={formControlStyles.control}
            type="password"
            name="password"
            minLength={isSignUp ? 8 : undefined}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
          />
          {isSignUp && <FormControl.Caption>8文字以上</FormControl.Caption>}
        </FormControl>
        <Button
          block
          className={formControlStyles.control}
          type="submit"
          variant="primary"
          loading={isSubmitting}
        >
          {labels[mode].submit}
        </Button>
        <Button
          block
          className={formControlStyles.control}
          variant="invisible"
          onClick={switchMode}
        >
          {labels[mode].switchMode}
        </Button>
      </Stack>
    </form>
  )
}
