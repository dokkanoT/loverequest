import { Heading, Stack, Text } from '@primer/react'
import { BackLink } from '@/features/outings/components/back-link'
import { EditStopsForm } from '@/features/outings/components/edit-stops-form'
import styles from '../../form-page.module.css'

export default async function EditStopsPage({
  params,
}: PageProps<'/pulls/[number]/commits'>) {
  const { number } = await params

  return (
    <Stack className={styles.page}>
      <BackLink href={`/pulls/${number}`}>#{number}</BackLink>
      <Stack direction="horizontal" gap="condensed" align="baseline">
        <Heading as="h1" variant="medium">
          Commits
        </Heading>
        <Text>＝当日の流れ</Text>
      </Stack>
      <EditStopsForm number={number} />
    </Stack>
  )
}
