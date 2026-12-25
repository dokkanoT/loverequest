import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  describeLoginError,
  type LoginError,
} from '@/features/login/describe-login-error'
import { authClient } from '@/shared/auth-client'

export type LoginMode = 'signIn' | 'signUp'

type Credentials = { email: string; password: string }

function sendCredentials(mode: LoginMode, credentials: Credentials) {
  if (mode === 'signUp') {
    // Better Authでは名前が必須。使うのは1人だけで、画面にも出さないので、決まった値を送る。
    return authClient.signUp.email({ ...credentials, name: 'owner' })
  }

  return authClient.signIn.email(credentials)
}

async function requestLogin(
  mode: LoginMode,
  credentials: Credentials,
): Promise<LoginError | null> {
  try {
    const { error } = await sendCredentials(mode, credentials)
    return error
  } catch {
    // つながらないときだけは、エラーを返さずに投げてくる。
    return { code: 'NETWORK_ERROR', status: 0 }
  }
}

export function useLogin() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  async function submit(mode: LoginMode, credentials: Credentials) {
    setIsSubmitting(true)
    setErrorMessage(undefined)

    const error = await requestLogin(mode, credentials)

    if (error) {
      setErrorMessage(describeLoginError(error))
      setIsSubmitting(false)
      return
    }

    router.replace('/')
  }

  function clearError() {
    setErrorMessage(undefined)
  }

  return { submit, isSubmitting, errorMessage, clearError }
}
