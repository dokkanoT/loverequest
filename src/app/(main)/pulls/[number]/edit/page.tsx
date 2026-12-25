import { Heading, Stack, Text } from '@primer/react'
import { BackLink } from '@/features/outings/components/back-link'
import { EditOutingForm } from '@/features/outings/components/edit-outing-form'
import styles from '../../form-page.module.css'

export default async function EditOutingPage({
  params,
}: PageProps<'/pulls/[number]/edit'>) {
  const { number } = await params

  return (
    <Stack className={styles.page}>
      <BackLink href={`/pulls/${number}`}>#{number}</BackLink>
      <Stack direction="horizontal" gap="condensed" align="baseline">
        <Heading as="h1" variant="medium">
          Edit pull request
        </Heading>
        <Text>＝デートを直す</Text>
      </Stack>
      <EditOutingForm number={number} />
    </Stack>
  )
}
