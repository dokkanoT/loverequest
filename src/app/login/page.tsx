import { Stack } from '@primer/react'
import { LoginForm } from '@/features/login/components/login-form'
import styles from './page.module.css'

export default function LoginPage() {
  return (
    <Stack as="main" padding="normal" className={styles.page}>
      <LoginForm />
    </Stack>
  )
}
