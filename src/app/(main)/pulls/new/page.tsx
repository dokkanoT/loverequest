import { Heading, Stack, Text } from '@primer/react'
import { NewOutingForm } from '@/features/outings/components/new-outing-form'
import styles from '../form-page.module.css'

export default function NewOutingPage() {
  return (
    <Stack className={styles.page}>
      <Stack direction="horizontal" gap="condensed" align="baseline">
        <Heading as="h1" variant="medium">
          New pull request
        </Heading>
        <Text>＝新しいデート</Text>
      </Stack>
      <NewOutingForm />
    </Stack>
  )
}
